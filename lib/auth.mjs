import { query } from "./db.mjs";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
export const digest = (s) => createHash("sha256").update(s).digest("hex");
export async function session() {
  const key = (await cookies()).get("sz_session")?.value;
  if (!key || !process.env.DATABASE_URL) return null;
  return (
    await query(
      "select token from sz_session where token=$1 and expires>now()",
      [digest(key)],
    )
  ).rows[0]?.token;
}
