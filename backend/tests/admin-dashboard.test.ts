import assert from "node:assert/strict";
import test from "node:test";

import { buildLastSevenDayKeys, localDateKey } from "../src/services/admin-dashboard";

test("creates stable restaurant-local reporting date keys", () => {
  const instant = new Date("2026-08-17T22:30:00.000Z");
  assert.equal(localDateKey(instant, "Europe/Berlin"), "2026-08-18");
  assert.equal(localDateKey(instant, "America/New_York"), "2026-08-17");
});

test("builds a chronological seven-day reporting window", () => {
  const keys = buildLastSevenDayKeys(new Date("2026-08-17T12:00:00.000Z"), "Europe/Berlin");
  assert.equal(keys.length, 7);
  assert.equal(keys[0], "2026-08-11");
  assert.equal(keys[6], "2026-08-17");
});
