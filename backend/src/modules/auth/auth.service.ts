import { randomBytes } from "node:crypto";

import { OAuth2Client } from "google-auth-library";
import { SignJWT, jwtVerify } from "jose";

import { env } from "../../shared/config/env.js";
import {
  ForbiddenError,
  UnauthorizedError
} from "../../shared/errors/index.js";
import { normalizeEmail } from "../../shared/utils/index.js";
import type { DevLoginBody } from "./auth.schemas.js";

export type AdminSession = {
  userId: string;
  email: string;
  role: "ADMIN";
};

const googleScopes = ["openid", "email", "profile"];

function requireAuthConfig() {
  if (
    !env.GOOGLE_CLIENT_ID ||
    !env.GOOGLE_CLIENT_SECRET ||
    !env.GOOGLE_REDIRECT_URI
  ) {
    throw new Error("Google auth is not configured");
  }

  return {
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
    redirectUri: env.GOOGLE_REDIRECT_URI
  };
}

function requireJwtConfig() {
  if (!env.AUTH_JWT_SECRET) {
    throw new Error("Admin JWT auth is not configured");
  }

  return {
    jwtSecret: env.AUTH_JWT_SECRET
  };
}

function buildGoogleClient() {
  const config = requireAuthConfig();

  return new OAuth2Client(
    config.clientId,
    config.clientSecret,
    config.redirectUri
  );
}

export function createOauthState(): string {
  return randomBytes(32).toString("hex");
}

export function createGoogleLoginUrl(state: string): string {
  const client = buildGoogleClient();

  return client.generateAuthUrl({
    access_type: "online",
    prompt: "select_account",
    scope: googleScopes,
    state
  });
}

export async function exchangeGoogleCodeForAdminSession(
  code: string
): Promise<string> {
  const config = requireAuthConfig();
  const client = buildGoogleClient();
  const { tokens } = await client.getToken(code);

  if (!tokens.id_token) {
    throw new UnauthorizedError("Google did not return an ID token");
  }

  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: config.clientId
  });

  const payload = ticket.getPayload();

  if (!payload?.email || !payload.email_verified || !payload.sub) {
    throw new UnauthorizedError("Google account could not be verified");
  }

  const email = normalizeEmail(payload.email);
  const { prisma } = await import("../../shared/prisma.js");
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user || user.role !== "ADMIN" || user.status === "DISABLED") {
    throw new ForbiddenError("This Google account is not an admin");
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      googleSub: user.googleSub ?? payload.sub,
      name: user.name ?? payload.name,
      status: "ACTIVE",
      lastLoginAt: new Date()
    }
  });

  return createAdminJwt({
    userId: updatedUser.id,
    email: updatedUser.email,
    role: "ADMIN"
  });
}

export async function createDevelopmentAdminSession(
  body: DevLoginBody
): Promise<string> {
  if (env.NODE_ENV !== "development") {
    throw new ForbiddenError("Development login is only available locally");
  }

  const email = normalizeEmail(body.email);
  const { prisma } = await import("../../shared/prisma.js");
  const adminCount = await prisma.user.count({
    where: {
      role: "ADMIN"
    }
  });
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (adminCount > 0 && (!existingUser || existingUser.role !== "ADMIN")) {
    throw new ForbiddenError("This email is not an admin");
  }

  const user = existingUser
    ? await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          role: "ADMIN",
          status: "ACTIVE",
          lastLoginAt: new Date()
        }
      })
    : await prisma.user.create({
        data: {
          email,
          role: "ADMIN",
          status: "ACTIVE",
          lastLoginAt: new Date()
        }
      });

  return createAdminJwt({
    userId: user.id,
    email: user.email,
    role: "ADMIN"
  });
}

export async function createAdminJwt(session: AdminSession): Promise<string> {
  const config = requireJwtConfig();
  const secret = new TextEncoder().encode(config.jwtSecret);

  return new SignJWT({
    email: session.email,
    role: session.role
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.userId)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret);
}

export async function verifyAdminJwt(token: string): Promise<AdminSession> {
  const config = requireJwtConfig();
  const secret = new TextEncoder().encode(config.jwtSecret);
  const { payload } = await jwtVerify(token, secret);

  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    payload.role !== "ADMIN"
  ) {
    throw new UnauthorizedError("Invalid admin session");
  }

  return {
    userId: payload.sub,
    email: payload.email,
    role: "ADMIN"
  };
}
