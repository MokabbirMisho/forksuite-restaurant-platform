import assert from "node:assert/strict";
import test from "node:test";

import { adminCustomerListQuerySchema, adminCustomerReferenceSchema } from "../src/validation/admin-customers";

test("bounds admin customer queries and validates opaque references", () => {
  assert.equal(adminCustomerListQuerySchema.safeParse({ q: "anna", limit: "100" }).success, true);
  assert.equal(adminCustomerListQuerySchema.safeParse({ limit: "500" }).success, false);
  assert.equal(adminCustomerReferenceSchema.safeParse({ customerRef: "6a8355789b754bc0425854f2" }).success, true);
  assert.equal(adminCustomerReferenceSchema.safeParse({ customerRef: "email@example.com" }).success, false);
});
