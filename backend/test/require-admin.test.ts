import { describe, expect, it } from "vitest";

import { requireAdmin } from "../src/modules/auth/require-admin.js";
import { createAdminJwt } from "../src/modules/auth/auth.service.js";
import { env } from "../src/shared/config/env.js";

env.AUTH_JWT_SECRET = "test-secret-with-at-least-32-characters";
env.AUTH_COOKIE_NAME = "test_admin_session";

describe("requireAdmin", () => {
  it("returns the admin session from the configured cookie", async () => {
    const token = await createAdminJwt({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });

    const request = {
      cookies: {
        [env.AUTH_COOKIE_NAME]: token
      }
    };

    await expect(requireAdmin(request as never)).resolves.toEqual({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
  });

  it("rejects requests without an admin session cookie", async () => {
    const request = {
      cookies: {}
    };

    await expect(requireAdmin(request as never)).rejects.toThrow(
      "Missing admin session"
    );
  });
});
