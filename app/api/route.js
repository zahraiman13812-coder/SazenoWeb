import { query } from "../../lib/db.mjs";
import { session, digest } from "../../lib/auth.mjs";
import { minutes } from "../../lib/articles.mjs";
import { article, site, item, message, note } from "../../lib/validation.mjs";
import { cookies } from "next/headers";
import { randomUUID, randomBytes } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { z } from "zod";
const reply = (data = {}, status = 200) => Response.json(data, { status });
const err = (error = "اطلاعات واردشده معتبر نیست.", status = 400) =>
  reply({ error }, status);
async function allowed(r, action) {
  const ip =
    r.headers.get("x-vercel-forwarded-for") ||
    r.headers.get("x-real-ip") ||
    "local";
  const key = action + digest(ip);
  await query("delete from sz_limit where expires<now()");
  const a = await query(
    "insert into sz_limit values($1,1,now()+interval '10 minutes') on conflict(key) do update set hits=sz_limit.hits+1 returning hits",
    [key],
  );
  return a.rows[0].hits <= 12;
}
export async function POST(r) {
  let op = "request";
  try {
    const origin = r.headers.get("origin");
    if (
      !origin ||
      new URL(origin).host !== r.headers.get("host") ||
      r.headers.get("x-sazeno") !== "1"
    )
      return err("مبدأ نامعتبر", 403);
    if (!process.env.DATABASE_URL)
      return err("پایگاه داده هنوز راه‌اندازی نشده است.", 503);
    if (+r.headers.get("content-length") > 3200000)
      return err("فایل بزرگ است.");
    if (r.headers.get("content-type")?.startsWith("image/")) {
      if (!(await session())) return err("ابتدا وارد شوید.", 401);
      const b = Buffer.from(await r.arrayBuffer());
      const mime =
        b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
          ? "image/png"
          : b.subarray(0, 3).toString("hex") === "ffd8ff"
            ? "image/jpeg"
            : b.toString("ascii", 0, 4) === "RIFF" &&
                b.toString("ascii", 8, 12) === "WEBP"
              ? "image/webp"
              : null;
      if (!mime || b.length > 3000000)
        return err("تصویر JPG، PNG یا WebP تا ۳ مگابایت انتخاب کنید.");
      const id = randomUUID();
      await query("insert into sz_media values($1,$2,$3)", [id, mime, b]);
      return reply({ image: "/media/" + id });
    }
    const { action, data, id } = await r.json();
    op = String(action)
      .replace(/[^a-z]/gi, "")
      .slice(0, 20);
    if (["login", "lead"].includes(action) && !(await allowed(r, action)))
      return err("تعداد تلاش زیاد است. ده دقیقه دیگر تلاش کنید.", 429);
    if (action === "lead") {
      const info = message.safeParse(data);
      if (!info.success || !z.uuid().safeParse(id).success)
        return err("ایمیل یا تلفن معتبر و شرح حداقل ۱۰ حرفی وارد کنید.");
      const a = await query(
        "insert into sz_lead (id,data) values($1,$2) on conflict do nothing returning id",
        [id, info.data],
      );
      if (
        !a.rowCount &&
        !(
          await query("select 1 from sz_lead where id=$1 and data=$2", [
            id,
            info.data,
          ])
        ).rowCount
      )
        return err("این درخواست قبلاً ثبت شده است.", 409);
      return reply({ ok: true });
    }
    const jar = await cookies();
    if (action === "login") {
      const u = (await query("select * from sz_admin")).rows[0];
      if (
        typeof data.password !== "string" ||
        !(await compare(data.password, u.password)) ||
        data.email?.trim().toLowerCase() !== u.email
      )
        return err("ایمیل یا رمز درست نیست.", 401);
      const key = randomBytes(32).toString("hex");
      await query("delete from sz_session where expires<now()");
      await query(
        "insert into sz_session values($1,now()+interval '12 hours')",
        [digest(key)],
      );
      jar.set("sz_session", key, {
        httpOnly: true,
        secure: !!process.env.VERCEL || origin.startsWith("https:"),
        sameSite: "lax",
        path: "/",
        maxAge: 43200,
      });
      return reply();
    }
    const token = await session();
    if (!token) return err("نشست پایان یافته، دوباره وارد شوید.", 401);
    switch (action) {
      case "logout":
        await query("delete from sz_session where token=$1", [token]);
        jar.delete("sz_session");
        break;
      case "password": {
        const u = (await query("select * from sz_admin")).rows[0];
        if (
          !(await compare(data.old, u.password)) ||
          data.password.length < 12 ||
          Buffer.byteLength(data.password) > 72
        )
          return err("رمز فعلی یا طول رمز جدید درست نیست.");
        await query(
          "with changed as (update sz_admin set password=$1 returning id) delete from sz_session where exists(select 1 from changed)",
          [await hash(data.password, 12)],
        );
        jar.delete("sz_session");
        break;
      }
      case "settings":
        await query("update sz_site set data=$1 where id=1", [
          site.parse(data),
        ]);
        break;
      case "article": {
        const result = article.safeParse(data);
        if (!result.success)
          return err("عنوان، نشانی، خلاصه، متن و توضیح تصویر را بررسی کنید.");
        const now = new Date().toISOString();
        const value = {
          ...result.data,
          minutes: minutes(result.data.body),
          updatedAt: now,
          publishedAt: result.data.published ? now : null,
        };
        if (id != null) {
          const saved = await query(
            `UPDATE sz_item SET data=$1::jsonb || jsonb_build_object('publishedAt',coalesce(data->>'publishedAt',$1::jsonb->>'publishedAt')) WHERE id=$2 AND data->>'kind'='مقاله' RETURNING id`,
            [value, z.int().positive().parse(id)],
          );
          if (!saved.rowCount) return err("مقاله پیدا نشد.", 404);
        } else await query("INSERT INTO sz_item(data) VALUES($1)", [value]);
        break;
      }
      case "save": {
        const value = item.parse(data);
        if (id)
          await query(
            "update sz_item set data=$1 where id=$2 and data->>'kind'<>'مقاله'",
            [value, z.int().positive().parse(id)],
          );
        else await query("insert into sz_item(data) values($1)", [value]);
        break;
      }
      case "remove":
        await query("delete from sz_item where id=$1", [
          z.int().positive().parse(id),
        ]);
        break;
      case "note":
        await query("update sz_lead set status=$1,note=$2 where id=$3", [
          note.parse(data).status,
          data.note,
          z.uuid().parse(id),
        ]);
        break;
      case "erase":
        await query("delete from sz_lead where id=$1", [z.uuid().parse(id)]);
        break;
      default:
        return err();
    }
    return reply();
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return err("فیلدها و نشانی‌های https را بررسی کنید.");
    console.error("sazeno", op, e.code || e.name);
    return err("خطای سرور. دوباره تلاش کنید.", 500);
  }
}
