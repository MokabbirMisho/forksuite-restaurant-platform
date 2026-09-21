import assert from "node:assert/strict";
import test from "node:test";

import { adminSlideCreateSchema, adminSlideUpdateSchema, adminSliderSettingsSchema } from "../src/validation/admin-slider";

const validSlide = {
  title: { de: "Gutes Essen", en: "Good food" },
  subtitle: { de: "Frisch gekocht", en: "Freshly cooked" },
  buttonLabel: { de: "Bestellen", en: "Order now" },
  buttonUrl: "/menu",
  desktopImageUrl: "https://cdn.example.com/hero.jpg",
  mobileImageUrl: "",
  textPosition: "left",
  overlayOpacity: 35,
  displayOrder: 0,
  status: "published",
  isActive: true,
  startsAt: "",
  endsAt: "",
};

test("validates bilingual responsive homepage slides", () => {
  assert.equal(adminSlideCreateSchema.safeParse(validSlide).success, true);
  assert.equal(adminSliderSettingsSchema.safeParse({ isEnabled: false }).success, true);
});

test("rejects unsafe images, links, opacity, and incomplete buttons", () => {
  assert.equal(adminSlideCreateSchema.safeParse({ ...validSlide, desktopImageUrl: "javascript:alert(1)" }).success, false);
  assert.equal(adminSlideCreateSchema.safeParse({ ...validSlide, buttonUrl: "javascript:alert(1)" }).success, false);
  assert.equal(adminSlideCreateSchema.safeParse({ ...validSlide, overlayOpacity: 100 }).success, false);
  assert.equal(adminSlideCreateSchema.safeParse({ ...validSlide, buttonUrl: "" }).success, false);
});

test("rejects reversed schedules and empty slide updates", () => {
  assert.equal(adminSlideCreateSchema.safeParse({ ...validSlide, startsAt: "2026-08-18T10:00:00.000Z", endsAt: "2026-08-17T10:00:00.000Z" }).success, false);
  assert.equal(adminSlideUpdateSchema.safeParse({ displayOrder: 2 }).success, true);
  assert.equal(adminSlideUpdateSchema.safeParse({}).success, false);
});
