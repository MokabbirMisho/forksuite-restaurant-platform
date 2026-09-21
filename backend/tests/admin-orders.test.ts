import assert from "node:assert/strict";
import test from "node:test";

import { getAllowedOrderTransitions } from "../src/services/admin-orders";
import { adminOrderStatusSchema } from "../src/validation/admin-orders";

test("allows only fulfilment-compatible order transitions", () => {
  assert.deepEqual(getAllowedOrderTransitions("accepted", "delivery"), ["preparing", "cancelled"]);
  assert.deepEqual(getAllowedOrderTransitions("preparing", "delivery"), ["out_for_delivery", "cancelled"]);
  assert.deepEqual(getAllowedOrderTransitions("preparing", "pickup"), ["ready_for_pickup", "cancelled"]);
  assert.deepEqual(getAllowedOrderTransitions("delivered", "delivery"), []);
});

test("rejects direct or unsupported order status changes", () => {
  assert.equal(adminOrderStatusSchema.safeParse({ orderNumber: "FS-20260817-ABC123", status: "delivered" }).success, true);
  assert.equal(adminOrderStatusSchema.safeParse({ orderNumber: "FS-20260817-ABC123", status: "accepted" }).success, false);
  assert.equal(adminOrderStatusSchema.safeParse({ orderNumber: "wrong", status: "preparing" }).success, false);
});
