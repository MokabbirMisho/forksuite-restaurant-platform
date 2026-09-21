import assert from "node:assert/strict";
import test from "node:test";

import { adminCategoryCreateSchema, adminProductCreateSchema, adminProductOptionsSchema, adminProductUpdateSchema } from "../src/validation/admin-menu";

test("validates bilingual admin menu categories", () => {
  assert.equal(adminCategoryCreateSchema.safeParse({
    slug: "sushi-rolls",
    name: { de: "Sushi Rollen", en: "Sushi Rolls" },
    description: { de: "", en: "" },
    imageUrl: "",
    displayOrder: 1,
    isActive: true,
  }).success, true);
});

test("validates unique bilingual size and extra option keys", () => {
  const option = { key: "large", name: { de: "Groß", en: "Large" }, priceDeltaCents: 300, isActive: true };
  assert.equal(adminProductOptionsSchema.safeParse({ sizes: [option], extras: [] }).success, true);
  assert.equal(adminProductOptionsSchema.safeParse({ sizes: [option, option], extras: [] }).success, false);
  assert.equal(adminProductOptionsSchema.safeParse({ sizes: [{ ...option, priceDeltaCents: -1 }], extras: [] }).success, false);
});

test("requires server-safe product prices and category ids", () => {
  const product = {
    slug: "salmon-roll",
    categoryId: "64b7f0e0e0e0e0e0e0e0e0e0",
    name: { de: "Lachs Rolle", en: "Salmon Roll" },
    description: { de: "Lachs", en: "Salmon" },
    imageUrl: "",
    basePriceCents: 1290,
    visualTone: "sand",
    dietaryLabels: [],
    displayOrder: 1,
    isActive: true,
    isAvailable: true,
    isFeatured: false,
  };
  assert.equal(adminProductCreateSchema.safeParse(product).success, true);
  assert.equal(adminProductCreateSchema.safeParse({ ...product, basePriceCents: 12.9 }).success, false);
  assert.equal(adminProductUpdateSchema.safeParse({ slug: "changed" }).success, false);
});
