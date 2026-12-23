"use client";
import Editor from "./editor";
import Chart from "./chart";
import { useState, useEffect } from "react";
import { sections } from "../../lib/defaults.mjs";
import { states } from "../../lib/validation.mjs";
import { send } from "../../lib/api";
const names = {
  title: "عنوان",
  heading: "تیتر صفحهٔ اصلی",
  accent: "بخش رنگی تیتر",
  intro: "متن معرفی",
  about: "درباره ما",
  email: "ایمیل",
  social: "لینک شبکه اجتماعی",
  old: "رمز فعلی",
  password: "رمز عبور",
  category: "دسته‌بندی",
  body: "توضیحات",
  image: "نشانی تصویر",
  tags: "فناوری‌ها",
  url: "لینک پروژه",
  position: "ترتیب نمایش",
  note: "یادداشت داخلی",
};
function Field({ k, v, required = false }) {
  const props = {
    name: k,
    defaultValue: v,
    required,
    dir: ["password", "old", "email", "image", "social", "url"].includes(k)
      ? "ltr"
      : "auto",
  };
  return (
    <label>
      {names[k]}
      {["body", "about", "intro", "note"].includes(k) ? (
        <textarea {...props} rows={4} />
      ) : (
        <input
          {...props}
          type={
            ["old", "password"].includes(k)
              ? "password"
              : k === "email"
                ? "email"
                : k === "position"
                  ? "number"
                  : "text"
          }
        />
      )}
    </label>
  );
}
const fields = (e) => Object.fromEntries(new FormData(e.currentTarget));
function csv(rows) {
  const cell = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^(\s*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  const table = [
    ["تاریخ", "نام", "تماس", "خدمت", "درخواست", "وضعیت", "یادداشت"],
    ...rows.map((x) => [
      x.created,
      x.data.name,
      x.data.contact,
      x.data.type,
      x.data.body,
      x.status,
      x.note,
    ]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      ["\ufeff" + table.map((row) => row.map(cell).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "sazeno-leads.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Admin({ payload }) {
  const [tab, setTab] = useState(0),
    [edit, setEdit] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [q, search] = useState(""),
    [filter, setFilter] = useState("");
  const labels = [
    "داشبورد",
    "پروژه‌ها",
    "خدمات",
    "پرسش‌ها",
    "درخواست‌ها",
    "تنظیمات سایت",
    "رمز عبور",
    "مقالات",
  ];
  function go(i) {
    setTab(i);
    setError("");
    setEdit(null);
    search("");
    setFilter("");
    window.scrollTo(0, 0);
  }
  async function run(action, data, id, file) {
    if (busy) return;
    if (
      ["erase", "remove"].includes(action) &&
      !confirm("این مورد برای همیشه حذف شود؟")
    )
      return;
    setError("");
    setBusy(true);
    try {
      if (file?.size) {
        if (file.size > 3000000) throw Error("حداکثر حجم ۳ مگابایت است.");
        data.image = (await send("upload", file)).image;
      }
      await send(action, data, id);
      sessionStorage.setItem(
        "saved",
        String(["password", "logout", "login"].includes(action) ? 0 : tab),
      );
      location.reload();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  useEffect(() => {
    const t = sessionStorage.getItem("saved");
    if (payload && t) {
      setTab(Number(t));
      sessionStorage.removeItem("saved");
    }
  }, []);
  const save = (
    <>
      <button className="primary" disabled={busy}>
        {busy ? "در حال ثبت…" : "ذخیره تغییرات"}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
  if (!payload)
    return (
      <main className="admin login">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run("login", fields(e));
          }}
        >
          <a href="/">
            <img src="/logo.webp" className="logo" alt="سازنو وب" />
          </a>
          <h2>ورود به مدیریت</h2>
          <Field k="email" required />
          <Field k="password" required />
          <button className="primary" disabled={busy}>
            ورود
          </button>
          <p role="alert">{error}</p>
        </form>
      </main>
    );
  const { items, settings, leads } = payload;
  const rows = leads.filter(
    (x) =>
      (!filter || x.status === filter) &&
      Object.values(x.data).join(" ").includes(q),
  );
  function lead(x) {
    return (
      <details key={x.id} className="panel">
        <summary>
          {x.data.name} · {x.data.type} <span>{x.status} ＋</span>
        </summary>
        <p>
          {new Date(x.created).toLocaleString("fa-IR", {
            timeZone: "Asia/Tehran",
          })}
        </p>
        <bdi>{x.data.contact}</bdi>
        <p>{x.data.body}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("note", fields(e), x.id);
          }}
        >
          <label>
            وضعیت
            <select name="status" defaultValue={x.status}>
              {states.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <Field k="note" v={x.note} />
          {save}{" "}
          <button type="button" onClick={() => run("erase", {}, x.id)}>
            حذف درخواست
          </button>
        </form>
      </details>
    );
  }
  return (
    <main className="admin wrap">
      <div className="row">
        <a href="/">مشاهدهٔ سایت ↗</a>
        <button onClick={() => run("logout")}>خروج</button>
      </div>
      <div className="tools">
        {labels.map((l, i) => (
          <button
            key={i}
            className={tab === i ? "primary" : ""}
            onClick={() => go(i)}
          >
            {l}
          </button>
        ))}
      </div>
      <h2>{labels[tab]}</h2>
      {tab === 7 && <Editor items={items} busy={busy} run={run} />}
      {error && <p role="alert">{error}</p>}
      {tab === 0 && (
        <>
          <div className="cards">
            {[
              [
                "پروژه منتشرشده",
                items.filter((i) => i.kind === "پروژه" && i.published).length,
                1,
              ],
              [
                "درخواست جدید",
                leads.filter((x) => x.status === "جدید").length,
                4,
              ],
              ["کل درخواست‌ها", leads.length, 4],
            ].map(([t, n, i]) => (
              <button key={t} onClick={() => go(i)}>
                {t} <strong>{n.toLocaleString("fa")}</strong>
              </button>
            ))}
          </div>
          <Chart rows={leads} />
          <h3>آخرین درخواست‌ها</h3>
          {leads.length ? (
            leads.slice(0, 4).map(lead)
          ) : (
            <p>هنوز درخواستی ثبت نشده است.</p>
          )}
        </>
      )}
      {tab === 4 && (
        <>
          <div className="tools">
            <input
              aria-label="جستجو در پیام‌ها"
              placeholder="جستجو در پیام‌ها"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="فیلتر وضعیت"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">همه وضعیت‌ها</option>
              {states.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button onClick={() => csv(rows)}>خروجی CSV</button>
          </div>
          {rows.length ? rows.map(lead) : <p>درخواستی پیدا نشد.</p>}
        </>
      )}
      {tab > 0 &&
        tab < 4 &&
        (edit ? (
          <form
            className="panel"
            onSubmit={(e) => {
              e.preventDefault();
              const d = fields(e);
              run(
                "save",
                {
                  ...edit,
                  ...d,
                  published: !!d.published,
                  concept: !!d.concept,
                },
                edit.id,
                d.file,
              );
            }}
          >
            <Field k="title" v={edit.title} required />
            {tab === 1 && (
              <>
                <Field k="category" v={edit.category} />
                <Field k="tags" v={edit.tags} />
                <Field k="url" v={edit.url} />
                <Field k="image" v={edit.image} />
                <label>
                  یا بارگذاری تصویر جدید تا ۳ مگابایت
                  <input
                    name="file"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="concept"
                    defaultChecked={edit.concept}
                  />{" "}
                  طرح مفهومی
                </label>
              </>
            )}
            <Field k="body" v={edit.body} required />
            <Field k="position" v={edit.position} required />
            <label>
              <input
                name="published"
                type="checkbox"
                defaultChecked={edit.published}
              />{" "}
              انتشار عمومی
            </label>
            {save}{" "}
            <button type="button" onClick={() => go(tab)}>
              انصراف
            </button>
          </form>
        ) : (
          <>
            <button
              className="primary"
              onClick={() =>
                setEdit({
                  kind: sections[tab - 1],
                  category: "",
                  tags: "",
                  image: "",
                  url: "",
                  position: items.length + 1,
                })
              }
            >
              افزودن {sections[tab - 1]}
            </button>
            {items
              .filter((x) => x.kind === sections[tab - 1])
              .map((x) => (
                <section className="row panel" key={x.id}>
                  <div>
                    {x.title}
                    <p>{x.published ? "منتشرشده" : "پیش‌نویس"}</p>
                  </div>
                  <div>
                    <button onClick={() => setEdit(x)}>ویرایش</button>{" "}
                    <button onClick={() => run("remove", {}, x.id)}>حذف</button>
                  </div>
                </section>
              ))}
          </>
        ))}
      {tab === 5 && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run("settings", fields(e));
          }}
        >
          {Object.entries(settings).map(([k, v]) => (
            <Field
              k={k}
              v={v}
              key={k}
              required={!["email", "social"].includes(k)}
            />
          ))}
          {save}
        </form>
      )}
      {tab === 6 && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run("password", fields(e));
          }}
        >
          <p>
            رمز جدید حداقل ۱۲ نویسه و حداکثر ۷۲ بایت باشد. تمام نشست‌ها بسته
            می‌شوند.
          </p>
          <Field k="old" required />
          <Field k="password" required />
          {save}
        </form>
      )}
    </main>
  );
}
