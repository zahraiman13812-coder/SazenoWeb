import { query } from "../../../lib/db.mjs";
import { z } from "zod";
export async function GET(_, ctx) {
  const { id } = await ctx.params;
  const file =
    z.uuid().safeParse(id).success &&
    (await query("select * from sz_media where id=$1", [id])).rows[0];
  return file
    ? new Response(file.content, {
        headers: {
          "Content-Type": file.mime,
          "Cache-Control": "public,max-age=31536000,immutable",
        },
      })
    : new Response(null, { status: 404 });
}
