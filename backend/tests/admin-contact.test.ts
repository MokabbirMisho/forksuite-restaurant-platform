import assert from "node:assert/strict";
import test from "node:test";
import { adminContactSettingsSchema } from "../src/validation/admin-contact";
import { defaultOpeningHours } from "../src/services/contact";

const valid = { contact: { email: "hello@example.com", phone: "+49 30 123456", street: "Main Street 1", postalCode: "10115", city: "Berlin", countryCode: "DE" }, location: { latitude: 52.52, longitude: 13.405 }, openingHours: defaultOpeningHours, content: { eyebrow: { de: "Kontakt", en: "Contact" }, heading: { de: "Besuchen Sie uns", en: "Visit us" }, description: { de: "Willkommen", en: "Welcome" }, isVisible: true, showMap: true, mapZoom: 15 } };

test("validates contact, map coordinates, and a complete weekly schedule", () => { assert.equal(adminContactSettingsSchema.safeParse(valid).success, true); });
test("rejects partial coordinates, duplicate weekdays, and incomplete open hours", () => {
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, location: { latitude: 52.52, longitude: null } }).success, false);
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, openingHours: valid.openingHours.map((item) => ({ ...item, day: "monday" })) }).success, false);
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, openingHours: valid.openingHours.map((item, index) => index === 0 ? { ...item, opensAt: "" } : item) }).success, false);
});
test("allows overnight hours and rejects invalid email, time, and zoom", () => {
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, openingHours: valid.openingHours.map((item, index) => index === 0 ? { ...item, opensAt: "18:00", closesAt: "02:00" } : item) }).success, true);
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, contact: { ...valid.contact, email: "invalid" } }).success, false);
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, openingHours: valid.openingHours.map((item, index) => index === 0 ? { ...item, opensAt: "25:00" } : item) }).success, false);
  assert.equal(adminContactSettingsSchema.safeParse({ ...valid, content: { ...valid.content, mapZoom: 20 } }).success, false);
});
