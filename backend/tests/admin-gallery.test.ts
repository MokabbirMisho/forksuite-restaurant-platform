import assert from "node:assert/strict";
import test from "node:test";

import { assertGalleryDraftPublishable } from "../src/services/admin-gallery";
import { adminGalleryPayloadSchema, adminGalleryRevisionIdSchema } from "../src/validation/admin-gallery";

const validGallery = {
  eyebrow: { de: "Galerie", en: "Gallery" },
  heading: { de: "Unser Restaurant", en: "Our restaurant" },
  description: { de: "Einblicke", en: "A closer look" },
  images: [{
    key: "image-0001",
    imageUrl: "https://cdn.example.com/restaurant.jpg",
    alt: { de: "Unser Gastraum", en: "Our dining room" },
    caption: { de: "Willkommen", en: "Welcome" },
    displayOrder: 0,
    isActive: true,
  }],
  isVisible: true,
};

test("validates a bilingual gallery with accessible images", () => {
  assert.equal(adminGalleryPayloadSchema.safeParse(validGallery).success, true);
});

test("rejects unsafe images, missing German alt text, duplicates, and excess images", () => {
  assert.equal(adminGalleryPayloadSchema.safeParse({ ...validGallery, images: [{ ...validGallery.images[0], imageUrl: "javascript:alert(1)" }] }).success, false);
  assert.equal(adminGalleryPayloadSchema.safeParse({ ...validGallery, images: [{ ...validGallery.images[0], alt: { de: "", en: "Room" } }] }).success, false);
  assert.equal(adminGalleryPayloadSchema.safeParse({ ...validGallery, images: [validGallery.images[0], validGallery.images[0]] }).success, false);
  assert.equal(adminGalleryPayloadSchema.safeParse({ ...validGallery, images: Array.from({ length: 13 }, (_, index) => ({ ...validGallery.images[0], key: `image-${String(index).padStart(4, "0")}` })) }).success, false);
});

test("validates revision references and prevents duplicate publications", () => {
  assert.equal(adminGalleryRevisionIdSchema.safeParse({ revisionId: "6a8355789b754bc042587259" }).success, true);
  assert.equal(adminGalleryRevisionIdSchema.safeParse({ revisionId: "latest" }).success, false);
  assert.doesNotThrow(() => assertGalleryDraftPublishable(true));
  assert.throws(() => assertGalleryDraftPublishable(false));
});
