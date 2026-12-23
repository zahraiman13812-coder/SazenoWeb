import { teamCopy } from "./team.mjs";
import pg from "pg";
import { settings, items } from "./defaults.mjs";
export function query(sql, args) {
  if (!process.env.DATABASE_URL) throw Error("DB missing");
  globalThis.szPool ??= new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    connectionTimeoutMillis: 6000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  return globalThis.szPool.query(sql, args);
}
export async function content(admin = false) {
  if (!process.env.DATABASE_URL && !admin)
    return { settings, items, preview: true };
  const [a, b] = await Promise.all([
    query("select data from sz_site where id=1"),
    query(
      "select * from sz_item " +
        (admin
          ? ""
          : "where data->>'published'='true' AND data->>'kind'<>'مقاله'") +
        " order by (data->>'position')::int,id",
    ),
  ]);
  return teamCopy(
    a.rows[0].data,
    b.rows.map((x) => ({ ...x.data, id: x.id })),
  );
}
