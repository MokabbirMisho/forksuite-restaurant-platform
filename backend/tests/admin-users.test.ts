import assert from "node:assert/strict";
import test from "node:test";

import { HttpError } from "../src/errors/http-error";
import { assertAdminStatusChangeAllowed } from "../src/services/admin-users";
import { adminUserIdSchema, adminUserStatusSchema } from "../src/validation/admin-users";

test("validates administrator identifiers and strict status payloads", () => {
  assert.equal(adminUserIdSchema.safeParse({ userId: "507f1f77bcf86cd799439011" }).success, true);
  assert.equal(adminUserIdSchema.safeParse({ userId: "not-an-id" }).success, false);
  assert.equal(adminUserStatusSchema.safeParse({ isActive: false }).success, true);
  assert.equal(adminUserStatusSchema.safeParse({ isActive: false, role: "staff" }).success, false);
});

test("blocks self-deactivation", () => {
  assert.throws(
    () => assertAdminStatusChangeAllowed("user-1", { id: "user-1", isActive: true, isPrimaryOwner: false }, false, 1),
    (error: unknown) => error instanceof HttpError && error.code === "SELF_DEACTIVATION_BLOCKED",
  );
});

test("blocks deactivating the final active Primary Owner", () => {
  assert.throws(
    () => assertAdminStatusChangeAllowed("actor", { id: "primary", isActive: true, isPrimaryOwner: true }, false, 1),
    (error: unknown) => error instanceof HttpError && error.code === "LAST_PRIMARY_OWNER",
  );
});

test("allows safe activation and deactivation changes", () => {
  assert.doesNotThrow(() => assertAdminStatusChangeAllowed("actor", { id: "other", isActive: true, isPrimaryOwner: false }, false, 1));
  assert.doesNotThrow(() => assertAdminStatusChangeAllowed("actor", { id: "other", isActive: false, isPrimaryOwner: false }, true, 1));
});
