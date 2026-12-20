import pg from "pg";
import { readFile } from "node:fs/promises";
import { hash } from "bcryptjs";
import { settings, items } from "../lib/defaults.mjs";
import { z } from "zod";
const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL) throw Error("DATABASE_URL missing");
const c = new pg.Client({ connectionString: DATABASE_URL });
await c.connect();
try {
  await c.query("begin");
  await c.query("select pg_advisory_xact_lock(314861)");
  await c.query(
    await readFile(new URL("./schema.sql", import.meta.url), "utf8"),
  );
  if (
    !(await c.query("select 1 from sz_admin")).rowCount ||
    process.argv.includes("--reset-admin")
  ) {
    if (
      !z.email().safeParse(ADMIN_EMAIL).success ||
      !ADMIN_PASSWORD ||
      ADMIN_PASSWORD.length < 12 ||
      Buffer.byteLength(ADMIN_PASSWORD) > 72
    )
      throw Error(
        "Enter valid ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters, max 72 bytes)",
      );
    await c.query(
      "insert into sz_admin values(1,$1,$2) on conflict(id) do update set email=$1,password=$2",
      [ADMIN_EMAIL.toLowerCase(), await hash(ADMIN_PASSWORD, 12)],
    );
    await c.query("delete from sz_session");
  }
  if (
    (
      await c.query("insert into sz_site values(1,$1) on conflict do nothing", [
        settings,
      ])
    ).rowCount
  )
    for (const { id, ...item } of items)
      await c.query("insert into sz_item(data) values($1)", [item]);
  await c.query("commit");
  console.log("PostgreSQL ready");
} finally {
  await c.end();
}
