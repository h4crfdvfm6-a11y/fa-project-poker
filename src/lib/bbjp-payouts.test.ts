import assert from "node:assert/strict";
import { test } from "node:test";
import { BBJP_POOL_CEILING, bbjpPaidAmount, bbjpPayoutFor, bbjpTierOf } from "./bbjp-payouts";

test("tier: an ace-high straight flush is a royal flush, a lower one is a straight flush", () => {
  assert.equal(bbjpTierOf([8, 14]), "royal_flush");
  assert.equal(bbjpTierOf([8, 9]), "straight_flush");
  assert.equal(bbjpTierOf([8, 5]), "straight_flush"); // wheel-style low straight flush
});

test("tier: four of a kind and full house", () => {
  assert.equal(bbjpTierOf([7, 13, 2]), "four_of_a_kind");
  assert.equal(bbjpTierOf([6, 10, 4]), "full_house");
});

test("tier: flush, straight and trips have no jackpot tier", () => {
  assert.equal(bbjpTierOf([5, 14, 12, 9, 6, 3]), null);
  assert.equal(bbjpTierOf([4, 9]), null);
  assert.equal(bbjpTierOf([3, 7]), null);
  assert.equal(bbjpTierOf([]), null);
});

test("fixed payouts per tier", () => {
  assert.equal(bbjpPayoutFor("royal_flush"), 50_000);
  assert.equal(bbjpPayoutFor("straight_flush"), 20_000);
  assert.equal(bbjpPayoutFor("four_of_a_kind"), 8_000);
  assert.equal(bbjpPayoutFor("full_house"), 3_000);
  assert.equal(bbjpPayoutFor(null), 0);
});

test("paid amount is the fixed payout, capped at the pool", () => {
  assert.equal(bbjpPaidAmount(100_000, "royal_flush"), 50_000);
  assert.equal(bbjpPaidAmount(100_000, "straight_flush"), 20_000);
  assert.equal(bbjpPaidAmount(100_000, "four_of_a_kind"), 8_000);
  assert.equal(bbjpPaidAmount(100_000, "full_house"), 3_000);
  assert.equal(bbjpPaidAmount(1_000, "royal_flush"), 1_000);
  assert.equal(bbjpPaidAmount(100_000, null), 0);
});

test("an empty or negative pool pays nothing", () => {
  assert.equal(bbjpPaidAmount(0, "royal_flush"), 0);
  assert.equal(bbjpPaidAmount(-500, "royal_flush"), 0);
});

test("the pool ceiling covers a royal flush twice over", () => {
  assert.equal(BBJP_POOL_CEILING, 100_000);
  assert.ok(BBJP_POOL_CEILING >= 2 * bbjpPayoutFor("royal_flush"));
});
