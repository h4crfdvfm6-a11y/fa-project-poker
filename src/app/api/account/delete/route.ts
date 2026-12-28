import { cookies } from "next/headers";
import { assertSameOrigin } from "@/lib/csrf";
import { AccountDeleteError, deleteAccount } from "@/lib/account-delete";
import { sql } from "@/lib/db";
import { getPlayerId } from "@/lib/session";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const memberId = await getPlayerId();
  if (!memberId) return Response.json({ error: "Sign in first" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { password?: string };
  if (!body.password) return Response.json({ error: "Enter your password" }, { status: 400 });

  const [account] = await sql<{ id: string }>("select id from accounts where member_id = $1", [memberId]);
  if (!account) return Response.json({ error: "Account not found" }, { status: 404 });

  try {
    await deleteAccount(account.id, body.password);
  } catch (error) {
    if (error instanceof AccountDeleteError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const jar = await cookies();
  jar.delete("fa_player");
  return Response.json({ ok: true });
}
