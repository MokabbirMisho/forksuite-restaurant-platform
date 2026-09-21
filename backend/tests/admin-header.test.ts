import assert from "node:assert/strict";
import test from "node:test";

import { adminHeaderSettingsSchema, adminNavigationItemCreateSchema, adminNavigationItemUpdateSchema } from "../src/validation/admin-header";
import { assertRequiredNavigationUpdate } from "../src/services/admin-header";

test("validates bilingual header settings", () => {
  assert.equal(adminHeaderSettingsSchema.safeParse({
    displayName: "Ember & Oak",
    logoUrl: "https://cdn.example.com/logo.png",
    locationLabel: "Berlin",
    orderButton: { label: { de: "Bestellen", en: "Order now" }, isVisible: true },
    languageSwitcherVisible: true,
    phoneShortcutVisible: false,
  }).success, true);
});

test("allows safe navigation destinations and rejects executable protocols", () => {
  const base = { key: "catering", label: { de: "Catering", en: "Catering" }, displayOrder: 5, isActive: true, showDesktop: true, showMobile: true };
  assert.equal(adminNavigationItemCreateSchema.safeParse({ ...base, url: "/catering" }).success, true);
  assert.equal(adminNavigationItemCreateSchema.safeParse({ ...base, url: "https://example.com" }).success, true);
  assert.equal(adminNavigationItemCreateSchema.safeParse({ ...base, url: "javascript:alert(1)" }).success, false);
});

test("requires non-empty strict navigation updates", () => {
  assert.equal(adminNavigationItemUpdateSchema.safeParse({ displayOrder: 2 }).success, true);
  assert.equal(adminNavigationItemUpdateSchema.safeParse({}).success, false);
  assert.equal(adminNavigationItemUpdateSchema.safeParse({ unknown: true }).success, false);
});

test("protects the required Menu destination and active state", () => {
  assert.doesNotThrow(() => assertRequiredNavigationUpdate({ isRequired: true }, { url: "/menu", isActive: true }));
  assert.throws(() => assertRequiredNavigationUpdate({ isRequired: true }, { url: "/offers" }));
  assert.throws(() => assertRequiredNavigationUpdate({ isRequired: true }, { isActive: false }));
});
