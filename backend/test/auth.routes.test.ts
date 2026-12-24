import Fastify from "fastify";
import cookie from "@fastify/cookie";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { env } from "../src/shared/config/env.js";

const mocks = vi.hoisted(() => ({
  createDevelopmentAdminSession: vi.fn(),
  createGoogleLoginUrl: vi.fn(),
  createOauthState: vi.fn(),
  exchangeGoogleCodeForAdminSession: vi.fn()
}));

vi.mock("../src/modules/auth/auth.service.js", () => ({
  createDevelopmentAdminSession: mocks.createDevelopmentAdminSession,
  createGoogleLoginUrl: mocks.createGoogleLoginUrl,
  createOauthState: mocks.createOauthState,
  exchangeGoogleCodeForAdminSession: mocks.exchangeGoogleCodeForAdminSession
}));

const { authRoutes } = await import("../src/modules/auth/auth.routes.js");

describe("auth routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.AUTH_COOKIE_NAME = "test_admin_session";
  });

  it("creates a development admin session", async () => {
    const app = Fastify();
    await app.register(cookie);
    await app.register(authRoutes, { prefix: "/api/auth" });

    mocks.createDevelopmentAdminSession.mockResolvedValueOnce("session-token");

    const response = await app.inject({
      method: "POST",
      url: "/api/auth/dev-login",
      payload: {
        email: "admin@example.org"
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
    expect(response.headers["set-cookie"]).toContain(
      "test_admin_session=session-token"
    );
    expect(mocks.createDevelopmentAdminSession).toHaveBeenCalledWith({
      email: "admin@example.org"
    });

    await app.close();
  });
});
