import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkFreeChipClaim,
  FREE_CHIP_DAILY_CAP,
  FREE_CHIP_INTERVAL_MS,
  utcDayStart,
} from "./free-chips";

const NOW = Date.UTC(2026, 11, 28, 15, 0, 0);

test("first claim of the day is allowed", () => {
  assert.deepEqual(checkFreeChipClaim({ now: NOW, lastClaimAt: null, claimsToday: 0 }), { ok: true });
});

test("a second claim inside 3 hours is refused and says when the next one is", () => {
  const last = NOW - (FREE_CHIP_INTERVAL_MS - 1000);
  assert.deepEqual(
    checkFreeChipClaim({ now: NOW, lastClaimAt: last, claimsToday: 1 }),
    { ok: false, reason: "too_soon", nextAt: last + FREE_CHIP_INTERVAL_MS },
  );
});

test("a claim exactly 3 hours after the last one is allowed", () => {
  const last = NOW - FREE_CHIP_INTERVAL_MS;
  assert.deepEqual(checkFreeChipClaim({ now: NOW, lastClaimAt: last, claimsToday: 1 }), { ok: true });
});

test("the daily cap stops claims even when the wait is over", () => {
  const last = NOW - FREE_CHIP_INTERVAL_MS * 2;
  assert.deepEqual(
    checkFreeChipClaim({ now: NOW, lastClaimAt: last, claimsToday: FREE_CHIP_DAILY_CAP }),
    { ok: false, reason: "daily_cap" },
  );
});

test("the day starts at UTC midnight", () => {
  assert.equal(utcDayStart(Date.UTC(2026, 11, 28, 23, 59, 59)), Date.UTC(2026, 11, 28));
  assert.equal(utcDayStart(Date.UTC(2026, 11, 29, 0, 0, 1)), Date.UTC(2026, 11, 29));
});
