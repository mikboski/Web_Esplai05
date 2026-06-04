import { describe, expect, it } from "vitest";

import { env } from "../src/shared/config/env.js";
import { createAdminJwt, verifyAdminJwt } from "../src/modules/auth/auth.service.js";

env.AUTH_JWT_SECRET = "test-secret-with-at-least-32-characters";

describe("auth service", () => {
  it("creates and verifies an admin JWT", async () => {
    const token = await createAdminJwt({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });

    await expect(verifyAdminJwt(token)).resolves.toEqual({
      userId: "admin-1",
      email: "admin@example.org",
      role: "ADMIN"
    });
  });

  it("rejects an invalid JWT", async () => {
    await expect(verifyAdminJwt("invalid-token")).rejects.toThrow();
  });
});
