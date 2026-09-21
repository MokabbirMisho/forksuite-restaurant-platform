import assert from "node:assert/strict";
import test from "node:test";

import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  hashAdminSessionToken,
  readCookie,
  serializeAdminSessionCookie,
} from "../src/security/admin-session";
import { adminLoginSchema } from "../src/validation/admin-auth";

test("creates and hashes high-entropy admin session tokens", () => {
  const token = createAdminSessionToken();
  assert.ok(token.length >= 40);
  assert.equal(hashAdminSessionToken(token), hashAdminSessionToken(token));
  assert.notEqual(hashAdminSessionToken(token), token);
});

test("serializes a protected admin session cookie", () => {
  const cookie = serializeAdminSessionCookie("secret-token", 3600);
  assert.match(cookie, new RegExp(`^${ADMIN_SESSION_COOKIE}=`));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.equal(readCookie(cookie, ADMIN_SESSION_COOKIE), "secret-token");
});

test("validates strict admin login input", () => {
  assert.equal(
    adminLoginSchema.safeParse({ email: "OWNER@EXAMPLE.COM", password: "secret", remember: true }).success,
    true,
  );
  assert.equal(
    adminLoginSchema.safeParse({ email: "owner@example.com", password: "secret", role: "owner" }).success,
    false,
  );
});
