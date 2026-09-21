import assert from "node:assert/strict";
import test from "node:test";

import { calculateOrderPricing } from "../src/services/order-pricing";
import { createTrackingToken, hashTrackingToken } from "../src/security/tracking-token";
import { checkoutOrderSchema } from "../src/validation/order";
import { trackingRequestSchema } from "../src/validation/tracking";

const validOrder = {
  locale: "en",
  customer: {
    fullName: "Test Customer",
    email: "customer@example.com",
    phone: "+49123456789",
  },
  fulfilment: {
    type: "delivery",
    timing: "asap",
    address: { street: "Teststrasse 1", postalCode: "10115", city: "Berlin" },
  },
  items: [
    { productId: "smoky-garden-burger", quantity: 2, extraKeys: [] },
  ],
  paymentMethod: "cash",
  termsAccepted: true,
};

test("calculates item subtotal, delivery fee, and total in cents", () => {
  assert.deepEqual(calculateOrderPricing([
    { unitPriceCents: 1290, quantity: 2 },
    { unitPriceCents: 420, quantity: 1 },
  ], 300), {
    currency: "EUR",
    itemsSubtotalCents: 3000,
    discountCents: 0,
    deliveryFeeCents: 300,
    tipCents: 0,
    totalCents: 3300,
  });
});

test("accepts a valid cash delivery order", () => {
  assert.equal(checkoutOrderSchema.safeParse(validOrder).success, true);
});

test("rejects client-controlled prices", () => {
  const result = checkoutOrderSchema.safeParse({
    ...validOrder,
    items: [{ ...validOrder.items[0], priceCents: 1 }],
  });
  assert.equal(result.success, false);
});

test("rejects card payment until provider integration exists", () => {
  assert.equal(
    checkoutOrderSchema.safeParse({ ...validOrder, paymentMethod: "card" }).success,
    false,
  );
});

test("creates high-entropy tracking tokens and hashes them deterministically", () => {
  const token = createTrackingToken();
  assert.ok(token.length >= 32);
  assert.equal(hashTrackingToken(token), hashTrackingToken(token));
  assert.notEqual(hashTrackingToken(token), token);
});

test("validates the public order number and tracking token contract", () => {
  assert.equal(
    trackingRequestSchema.safeParse({
      orderNumber: "FS-20260817-ABC123",
      token: "a-secure-token-that-is-long-enough",
    }).success,
    true,
  );
  assert.equal(
    trackingRequestSchema.safeParse({
      orderNumber: "wrong",
      token: "a-secure-token-that-is-long-enough",
    }).success,
    false,
  );
});
