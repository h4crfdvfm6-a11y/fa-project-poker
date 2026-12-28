import { assertSameOrigin } from "@/lib/csrf";
import { claimFreeChips } from "@/lib/free-chips";
import { getPlayerId } from "@/lib/session";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const memberId = await getPlayerId();
  if (!memberId) return Response.json({ error: "Sign in first" }, { status: 401 });

  const result = await claimFreeChips(memberId);
  if (!result.ok) {
    const error =
      result.reason === "daily_cap"
        ? "You have used today's free chips. Come back tomorrow."
        : "Free chips are not ready yet.";
    return Response.json(
      { error, reason: result.reason, nextAt: "nextAt" in result ? result.nextAt : null },
      { status: 429 },
    );
  }
  return Response.json({ ok: true, chips: result.chips, nextAt: result.nextAt });
}
