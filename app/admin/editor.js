"use client";
import { useState } from "react";
import { templates, articlePath } from "../../lib/articles.mjs";
import { Story } from "../blog/journal";
const blank = {
  kind: "مقاله",
  title: "",
  slug: "",
  body: "",
  summary: "",
  category: "",
  image: "",
  alt: "",
  seoTitle: "",
  published: false,
  position: 0,
};
export default function Editor({ items, run, busy }) {
  const [a, edit] = useState(null),
    [preview, show] = useState(false);
  const change = (e) => edit({ ...a, [e.target.name]: e.target.value });
  if (!a)
    return (
      <>
        <button className="primary" onClick={() => edit(blank)}>
          افزودن مقاله
        </button>
        <details>
          <summary>شروع از یک متن پیشنهادی</summary>
          {templates.map((t) => (
            <button key={t.slug} onClick={() => edit(t)}>
              {t.title}
            </button>
          ))}
        </details>
        {items
          .filter((i) => i.kind === "مقاله")
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .map((x) => (
            <section className="row panel" key={x.id}>
              <div>
                {x.title}
                <p>
                  {x.published ? (
                    <a href={articlePath(x)}>منتشرشده · مشاهده ↗</a>
                  ) : (
                    "پیش‌نویس"
                  )}
                </p>
              </div>
              <div>
                <button disabled={busy} onClick={() => edit(x)}>
                  ویرایش
                </button>
                <button disabled={busy} onClick={() => run("remove", {}, x.id)}>
                  حذف
                </button>
              </div>
            </section>
          ))}
      </>
    );
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        run("article", a, a.id, e.currentTarget.elements.file.files[0]);
      }}
    >
      <label>
        عنوان مقاله
        <input
          name="title"
          value={a.title}
          onChange={change}
          required
          maxLength={120}
        />
      </label>
      <label>
        نشانی کوتاه انگلیسی، مثلاً web-design
        <input
          name="slug"
          dir="ltr"
          value={a.slug}
          onChange={change}
          required
          maxLength={85}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
        />
      </label>
      <label>
        دسته‌بندی
        <input
          name="category"
          value={a.category}
          onChange={change}
          maxLength={55}
        />
      </label>
      <label>
        عنوان سئو (اختیاری)
        <input
          name="seoTitle"
          value={a.seoTitle}
          onChange={change}
          maxLength={120}
        />
      </label>
      <label>
        خلاصه و توضیحات سئو ({a.summary.length} از ۳۰۰)
        <textarea
          name="summary"
          value={a.summary}
          required={a.published}
          onChange={change}
          rows={3}
          maxLength={300}
        />
      </label>
      <label>
        متن مقاله
        <textarea
          name="body"
          value={a.body}
          required={a.published}
          onChange={change}
          rows={15}
          maxLength={60000}
        />
      </label>
      <p>
        برای تیتر میان متن، اول خط <bdi dir="ltr">## </bdi> و یک فاصله بگذارید.
        برای فهرست از خط تیره و فاصله استفاده کنید. هر خط عادی یک پاراگراف است.
      </p>
      <label>
        تصویر جلد (نشانی اختیاری)
        <input
          name="image"
          dir="ltr"
          value={a.image}
          onChange={change}
          placeholder="https://…"
        />
      </label>
      <label>
        یا بارگذاری تصویر تا ۳ مگابایت
        <input
          name="file"
          type="file"
          accept="image/png,image/webp,image/jpeg"
        />
      </label>
      <label>
        توضیح تصویر برای انتشار
        <input name="alt" value={a.alt} maxLength={150} onChange={change} />
      </label>
      <label>
        <input
          type="checkbox"
          checked={a.published}
          onChange={(e) => edit({ ...a, published: e.target.checked })}
        />{" "}
        انتشار عمومی
      </label>
      <div className="tools">
        <button className="primary" disabled={busy}>
          {busy
            ? "در حال ذخیره…"
            : a.published
              ? "ذخیره و انتشار"
              : "ذخیره پیش‌نویس"}
        </button>
        <button type="button" onClick={() => show(!preview)}>
          پیش‌نمایش متن
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            edit(null);
            show(false);
          }}
        >
          انصراف
        </button>
      </div>
      {preview && <Story a={a} />}
    </form>
  );
}
