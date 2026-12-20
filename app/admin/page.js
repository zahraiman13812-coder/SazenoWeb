import { session } from "../../lib/auth.mjs";
import { query, content } from "../../lib/db.mjs";
import Admin from "./panel";
export const metadata = {
  title: "مدیریت سازنو وب",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  if (!(await session())) return <Admin />;
  const leads = (
    await query("select * from sz_lead order by created desc")
  ).rows.map((x) => ({ ...x, created: x.created.toISOString() }));
  return <Admin payload={{ ...(await content(true)), leads }} />;
}
