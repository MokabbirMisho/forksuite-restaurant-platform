import assert from "node:assert/strict";
import test from "node:test";

import { assertTestimonialsDraftPublishable } from "../src/services/admin-testimonials";
import { adminTestimonialsPayloadSchema, adminTestimonialsRevisionIdSchema } from "../src/validation/admin-testimonials";

const valid = { eyebrow: { de: "Gästestimmen", en: "Reviews" }, heading: { de: "Sehr beliebt", en: "Guest favourite" }, description: { de: "", en: "" }, testimonials: [{ key: "review-0001", customerName: "Anna", customerDetail: { de: "Berlin", en: "" }, quote: { de: "Sehr gutes Essen.", en: "Excellent food." }, avatarUrl: "https://cdn.example.com/anna.jpg", rating: 5, displayOrder: 0, isActive: true }], isVisible: true };

test("validates bilingual testimonials", () => { assert.equal(adminTestimonialsPayloadSchema.safeParse(valid).success, true); });
test("rejects unsafe avatars, invalid ratings, missing German quotes, duplicates, and excess items", () => {
  assert.equal(adminTestimonialsPayloadSchema.safeParse({ ...valid, testimonials: [{ ...valid.testimonials[0], avatarUrl: "javascript:alert(1)" }] }).success, false);
  assert.equal(adminTestimonialsPayloadSchema.safeParse({ ...valid, testimonials: [{ ...valid.testimonials[0], rating: 6 }] }).success, false);
  assert.equal(adminTestimonialsPayloadSchema.safeParse({ ...valid, testimonials: [{ ...valid.testimonials[0], quote: { de: "", en: "Good" } }] }).success, false);
  assert.equal(adminTestimonialsPayloadSchema.safeParse({ ...valid, testimonials: [valid.testimonials[0], valid.testimonials[0]] }).success, false);
  assert.equal(adminTestimonialsPayloadSchema.safeParse({ ...valid, testimonials: Array.from({ length: 13 }, (_, index) => ({ ...valid.testimonials[0], key: `review-${String(index).padStart(4, "0")}` })) }).success, false);
});
test("validates revision references and prevents duplicate publications", () => { assert.equal(adminTestimonialsRevisionIdSchema.safeParse({ revisionId: "6a8355789b754bc042587259" }).success, true); assert.equal(adminTestimonialsRevisionIdSchema.safeParse({ revisionId: "latest" }).success, false); assert.doesNotThrow(() => assertTestimonialsDraftPublishable(true)); assert.throws(() => assertTestimonialsDraftPublishable(false)); });
