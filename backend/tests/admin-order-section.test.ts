import assert from "node:assert/strict";
import test from "node:test";

import { assertOrderSectionDraftPublishable } from "../src/services/admin-order-section";
import { adminOrderSectionPayloadSchema, adminOrderSectionRevisionIdSchema } from "../src/validation/admin-order-section";

const validSection = {
  heading: { de: "Lieferung & Abholung", en: "Delivery & pickup" },
  supportingText: { de: "Direkt bestellen.", en: "Order direct." },
  buttonLabel: { de: "Bestellen", en: "Order now" },
  deliveryLabel: { de: "Lieferung", en: "Delivery" },
  pickupLabel: { de: "Abholung", en: "Pickup" },
  backgroundImageUrl: "https://cdn.example.com/order.jpg",
  backgroundColor: "#e85d32",
  isVisible: true,
};

test("validates bilingual Order Section content", () => {
  assert.equal(adminOrderSectionPayloadSchema.safeParse(validSection).success, true);
});

test("rejects unsafe media and malformed colours", () => {
  assert.equal(adminOrderSectionPayloadSchema.safeParse({ ...validSection, backgroundImageUrl: "javascript:alert(1)" }).success, false);
  assert.equal(adminOrderSectionPayloadSchema.safeParse({ ...validSection, backgroundColor: "orange" }).success, false);
});

test("validates revisions and prevents duplicate publications", () => {
  assert.equal(adminOrderSectionRevisionIdSchema.safeParse({ revisionId: "6a8355789b754bc042587259" }).success, true);
  assert.equal(adminOrderSectionRevisionIdSchema.safeParse({ revisionId: "previous" }).success, false);
  assert.doesNotThrow(() => assertOrderSectionDraftPublishable(true));
  assert.throws(() => assertOrderSectionDraftPublishable(false));
});
