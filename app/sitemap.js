import { content } from "../lib/db.mjs";
import { listArticles } from "../lib/journal.mjs";
import { articlePath } from "../lib/articles.mjs";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const base = "https://sazenoweb.ir";
  const [{ items }, posts] = await Promise.all([
    content(),
    process.env.DATABASE_URL ? listArticles() : [],
  ]);
  return [
    { url: base + "/" },
    ...items
      .filter((i) => i.kind === "پروژه")
      .map((i) => ({ url: base + "/work/" + i.id })),
    ...(posts.length
      ? [
          { url: base + "/blog" },
          ...posts.map((a) => ({
            url: base + articlePath(a),
            lastModified: a.updatedAt,
          })),
        ]
      : []),
  ];
}
