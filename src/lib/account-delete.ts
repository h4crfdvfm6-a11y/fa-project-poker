import { verifyPassword } from "./accounts";
import { sql, withTransaction } from "./db";

export class AccountDeleteError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/**
 * Deletes a player's login and personal data. Chip and purchase records stay
 * in the ledger, linked to an anonymised member, because they are payment and
 * accounting records. Admin accounts cannot be deleted from here.
 */
export async function deleteAccount(accountId: string, password: string): Promise<void> {
  const [account] = await sql<{
    id: string;
    member_id: string | null;
    is_admin: boolean;
    password_hash: string;
  }>("select id, member_id, is_admin, password_hash from accounts where id = $1", [accountId]);
  if (!account) throw new AccountDeleteError("Account not found", 404);
  if (account.is_admin) throw new AccountDeleteError("Admin accounts cannot be deleted here", 403);
  if (!(await verifyPassword(password, account.password_hash))) {
    throw new AccountDeleteError("That password is not right", 401);
  }

  await withTransaction(async (q) => {
    const memberId = account.member_id;
    if (memberId) {
      const seated = await q("select 1 from table_seats where member_id = $1 limit 1", [memberId]);
      if (seated.length) {
        throw new AccountDeleteError("Leave your table before deleting your account", 409);
      }
      await q("delete from member_avatars where member_id = $1", [memberId]);
      await q("delete from member_inventory where member_id = $1", [memberId]);
      await q("delete from member_rewards where member_id = $1", [memberId]);
      await q("delete from member_tickets where member_id = $1", [memberId]);
      await q("update members set display_name = 'Deleted player' where id = $1", [memberId]);
    }
    await q("delete from accounts where id = $1", [account.id]);
  });
}
