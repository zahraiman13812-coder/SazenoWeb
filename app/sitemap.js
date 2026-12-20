import { content } from "../lib/db.mjs";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return [
    "",
    ...(await content()).items
      .filter((i) => i.kind === "پروژه")
      .map((i) => "/work/" + i.id),
  ].map((path) => ({ url: "https://sazenoweb.ir" + path }));
}
