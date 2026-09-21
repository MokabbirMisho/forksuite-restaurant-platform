import assert from "node:assert/strict";
import test from "node:test";

import { adminNewsTickerCreateSchema, adminNewsTickerIdSchema, adminNewsTickerUpdateSchema } from "../src/validation/admin-news-ticker";

const validMessage = {
  message: { de: "Heute kostenlos liefern", en: "Free delivery today" },
  linkUrl: "/menu",
  startsAt: "2026-08-17T10:00:00.000Z",
  endsAt: "2026-08-18T10:00:00.000Z",
  backgroundColor: "#171512",
  textColor: "#f7f3ea",
  displayOrder: 0,
  status: "published",
  isActive: true,
};

test("validates a bilingual scheduled news ticker message", () => {
  assert.equal(adminNewsTickerCreateSchema.safeParse(validMessage).success, true);
});

test("rejects unsafe links, invalid colours, and reversed publication windows", () => {
  assert.equal(adminNewsTickerCreateSchema.safeParse({ ...validMessage, linkUrl: "javascript:alert(1)" }).success, false);
  assert.equal(adminNewsTickerCreateSchema.safeParse({ ...validMessage, backgroundColor: "red" }).success, false);
  assert.equal(adminNewsTickerCreateSchema.safeParse({ ...validMessage, endsAt: "2026-08-16T10:00:00.000Z" }).success, false);
});

test("allows partial updates and validates opaque message ids", () => {
  assert.equal(adminNewsTickerUpdateSchema.safeParse({ isActive: false }).success, true);
  assert.equal(adminNewsTickerUpdateSchema.safeParse({}).success, false);
  assert.equal(adminNewsTickerIdSchema.safeParse({ id: "6a8355789b754bc0425854f2" }).success, true);
});
