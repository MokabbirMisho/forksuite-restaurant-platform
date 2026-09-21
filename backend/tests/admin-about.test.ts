import assert from "node:assert/strict";
import test from "node:test";

import { adminAboutPayloadSchema, adminAboutRevisionIdSchema } from "../src/validation/admin-about";
import { assertAboutDraftPublishable } from "../src/services/admin-about";

const validAbout = {
  eyebrow: { de: "Unsere Geschichte", en: "Our story" },
  heading: { de: "Mit Feuer gekocht", en: "Cooked with fire" },
  description: { de: "Saisonal und ehrlich.", en: "Seasonal and honest." },
  mainImageUrl: "https://cdn.example.com/team.jpg",
  mainImageAlt: { de: "Das Küchenteam", en: "The kitchen team" },
  secondaryImageUrl: "",
  secondaryImageAlt: { de: "", en: "" },
  highlights: [{ label: { de: "Gegründet", en: "Founded" }, value: { de: "2019", en: "2019" } }],
  layout: "image-left",
  isVisible: true,
};

test("validates bilingual About Us content and highlights", () => {
  assert.equal(adminAboutPayloadSchema.safeParse(validAbout).success, true);
});

test("requires accessible German alt text for configured images", () => {
  assert.equal(adminAboutPayloadSchema.safeParse({ ...validAbout, mainImageAlt: { de: "", en: "" } }).success, false);
  assert.equal(adminAboutPayloadSchema.safeParse({ ...validAbout, mainImageUrl: "", mainImageAlt: { de: "", en: "" } }).success, true);
});

test("rejects unsafe media protocols, too many highlights, and invalid revisions", () => {
  assert.equal(adminAboutPayloadSchema.safeParse({ ...validAbout, mainImageUrl: "javascript:alert(1)" }).success, false);
  assert.equal(adminAboutPayloadSchema.safeParse({ ...validAbout, highlights: Array(7).fill(validAbout.highlights[0]) }).success, false);
  assert.equal(adminAboutRevisionIdSchema.safeParse({ revisionId: "6a8355789b754bc042587259" }).success, true);
  assert.equal(adminAboutRevisionIdSchema.safeParse({ revisionId: "latest" }).success, false);
});

test("prevents unchanged drafts from creating duplicate publications", () => {
  assert.doesNotThrow(() => assertAboutDraftPublishable(true));
  assert.throws(() => assertAboutDraftPublishable(false));
});
