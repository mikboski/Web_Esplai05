import type { FastifyPluginAsync } from "fastify";

import { env } from "../../shared/config/env.js";
import { UnauthorizedError } from "../../shared/errors/index.js";
import { parseBody, parseQuery } from "../../shared/http/index.js";
import { requireAdmin } from "./require-admin.js";
import {
  createDevelopmentAdminSession,
  createGoogleLoginUrl,
  createOauthState,
  exchangeGoogleCodeForAdminSession
} from "./auth.service.js";
import { devLoginBodySchema, googleCallbackQuerySchema } from "./auth.schemas.js";

const oauthStateCookie = "esplai05_oauth_state";

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.get("/google/start", async (_request, reply) => {
    const state = createOauthState();
    const loginUrl = createGoogleLoginUrl(state);

    return reply
      .setCookie(oauthStateCookie, state, {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        path: "/api/auth/google",
        maxAge: 10 * 60
      })
      .redirect(loginUrl);
  });

  app.get("/google/callback", async (request, reply) => {
    const query = parseQuery(request, googleCallbackQuerySchema);
    const expectedState = request.cookies[oauthStateCookie];

    if (!expectedState || expectedState !== query.state) {
      throw new UnauthorizedError("Invalid OAuth state");
    }

    const sessionJwt = await exchangeGoogleCodeForAdminSession(query.code);

    return reply
      .clearCookie(oauthStateCookie, { path: "/api/auth/google" })
      .setCookie(env.AUTH_COOKIE_NAME, sessionJwt, {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
        path: "/",
        maxAge: 8 * 60 * 60
      })
      .redirect(env.FRONTEND_ADMIN_URL);
  });

  app.post("/dev-login", async (request, reply) => {
    const body = parseBody(request, devLoginBodySchema);
    const sessionJwt = await createDevelopmentAdminSession(body);

    return reply
      .setCookie(env.AUTH_COOKIE_NAME, sessionJwt, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 8 * 60 * 60
      })
      .send({ ok: true });
  });

  app.post("/logout", async (_request, reply) => {
    return reply.clearCookie(env.AUTH_COOKIE_NAME, { path: "/" }).send({
      ok: true
    });
  });

  app.get("/me", async (request) => {
    const session = await requireAdmin(request);

    return {
      user: session
    };
  });
};
