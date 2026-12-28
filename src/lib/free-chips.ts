import { withTransaction } from "./db";
import { id } from "./ids";
import { ensureOnce } from "./schema-once";

/** Time between two free-chip claims. Reference: WSOP gives chips every 3 hours. */
export const FREE_CHIP_INTERVAL_MS = 3 * 60 * 60 * 1000;

/** Most free-chip claims a player can make in one UTC day. */
export const FREE_CHIP_DAILY_CAP = 5;

/** Chips per claim. Placeholder amount: the smallest Copper cash buy-in. */
export const FREE_CHIP_AMOUNT = 2000;

/** Same club id as DEFAULT_CLUB_ID in club.ts, kept here to avoid an import cycle. */
const CLUB_ID = "club_fa_poker";

export type ClaimCheck =
  | { ok: true }
  | { ok: false; reason: "too_soon"; nextAt: number }
  | { ok: false; reason: "daily_cap" };

/** Pure rule: may this player claim now? */
export function checkFreeChipClaim(input: {
  now: number;
  lastClaimAt: number | null;
  claimsToday: number;
}): ClaimCheck {
  if (input.claimsToday >= FREE_CHIP_DAILY_CAP) return { ok: false, reason: "daily_cap" };
  if (input.lastClaimAt != null && input.now - input.lastClaimAt < FREE_CHIP_INTERVAL_MS) {
    return { ok: false, reason: "too_soon", nextAt: input.lastClaimAt + FREE_CHIP_INTERVAL_MS };
  }
  return { ok: true };
}

/** Start of the UTC day containing `now`, in milliseconds. */
export function utcDayStart(now: number): number {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export async function ensureFreeChipSchema() {
  await ensureOnce("free-chips-v1", async () => {
    await withTransaction(async (q) => {
      await q(
        `create table if not exists free_chip_claims (
           id text primary key,
           member_id text not null references members(id),
           claimed_ms bigint not null,
           chips integer not null
         )`,
      );
      await q(
        `create index if not exists free_chip_claims_member_idx
         on free_chip_claims (member_id, claimed_ms)`,
      );
    });
  });
}

export type ClaimResult =
  | { ok: true; chips: number; nextAt: number }
  | { ok: false; reason: "too_soon"; nextAt: number }
  | { ok: false; reason: "daily_cap" };

/**
 * Credit one free-chip claim if the rule allows it. Runs in one transaction and
 * locks the member row, so two quick clicks cannot both claim.
 */
export async function claimFreeChips(memberId: string, now = Date.now()): Promise<ClaimResult> {
  await ensureFreeChipSchema();
  return withTransaction(async (q) => {
    await q(`select id from members where id = $1 for update`, [memberId]);
    const [row] = await q<{ last: string | null; today: number }>(
      `select max(claimed_ms)::text as last,
              count(*) filter (where claimed_ms >= $2)::int as today
       from free_chip_claims where member_id = $1`,
      [memberId, utcDayStart(now)],
    );
    const check = checkFreeChipClaim({
      now,
      lastClaimAt: row?.last == null ? null : Number(row.last),
      claimsToday: Number(row?.today ?? 0),
    });
    if (!check.ok) return check;

    await q(
      `insert into free_chip_claims (id, member_id, claimed_ms, chips) values ($1,$2,$3,$4)`,
      [id("fch"), memberId, now, FREE_CHIP_AMOUNT],
    );
    await q(
      `update members set chip_balance = chip_balance + $2 where id = $1`,
      [memberId, FREE_CHIP_AMOUNT],
    );
    await q(
      `insert into chip_ledger (id, club_id, member_id, amount, reason, created_by)
       values ($1,$2,$3,$4,'free_chips','system')`,
      [id("led"), CLUB_ID, memberId, FREE_CHIP_AMOUNT],
    );
    return { ok: true, chips: FREE_CHIP_AMOUNT, nextAt: now + FREE_CHIP_INTERVAL_MS };
  });
}
