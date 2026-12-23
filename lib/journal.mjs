import { query } from "./db.mjs";
import { examples, minutes } from "./articles.mjs";
const published = "data->>'kind'='مقاله' AND data->>'published'='true'";
export async function listArticles(limit = 2147483647) {
  if (!process.env.DATABASE_URL)
    return examples
      .slice(0, limit)
      .map(({ body, ...a }) => ({ ...a, minutes: minutes(body) }));
  const { rows } = await query(
    `SELECT id,data-'body' AS info FROM sz_item WHERE ${published} ORDER BY data->>'publishedAt' DESC,id DESC LIMIT $1`,
    [limit],
  );
  return rows.map(({ id, info }) => ({ ...info, id }));
}
export async function getArticle(id) {
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) return null;
  if (!process.env.DATABASE_URL) return examples.find((a) => a.id === id);
  const { rows } = await query(
    `SELECT data FROM sz_item WHERE id=$1 AND ${published}`,
    [id],
  );
  return rows.length ? { ...rows[0].data, id } : null;
}
