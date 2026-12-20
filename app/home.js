"use client";
import Stars from "./stars";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpLeft,
  ArrowLeft,
  ArrowUp,
  Menu,
  X,
  Plus,
  Layers,
  CodeXml,
  Orbit,
  Mouse,
  MessageCircle,
  Check,
  LoaderCircle,
} from "lucide-react";
import { send } from "../lib/api";
const links = [
  ["top", "خانه"],
  ["works", "نمونه‌کارها"],
  ["services", "خدمات"],
  ["about", "درباره ما"],
  ["faq", "سوالات متداول"],
];
function ProjectForm({ types, preview }) {
  const [state, set] = useState(""),
    key = useRef("");
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (state === "wait") return;
    set("wait");
    try {
      key.current ||= crypto.randomUUID();
      await send("lead", Object.fromEntries(new FormData(form)), key.current);
      form.reset();
      set("done");
      key.current = "";
    } catch (err) {
      set(err.message || "اتصال برقرار نشد.");
    }
  }
  return state === "done" ? (
    <div className="panel" role="status">
      <Check /> درخواست شما ثبت شد. از طریق اطلاعاتی که وارد کردید با شما تماس
      می‌گیریم.
      <br />
      <button onClick={() => set("")}>درخواست جدید</button>
    </div>
  ) : (
    <form onSubmit={submit} className="panel fields">
      <label>
        نام و نام خانوادگی
        <input
          name="name"
          autoComplete="name"
          required
          maxLength={90}
          minLength={2}
        />
      </label>
      <label>
        تلفن یا ایمیل
        <input
          name="contact"
          autoComplete="email"
          dir="ltr"
          required
          maxLength={160}
          minLength={6}
        />
      </label>
      <label className="wide">
        نوع پروژه
        <select name="type">
          {[...new Set([...types, "مشاوره", "سایر"])].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="wide">
        شرح پروژه
        <textarea
          rows="4"
          name="body"
          placeholder="چه چیزی می‌خواهید بسازیم؟"
          minLength={10}
          required
          maxLength={3000}
        />
      </label>
      {preview && (
        <p className="wide">
          نسخهٔ نمایشی است. برای ثبت درخواست، دیتابیس را متصل کنید.
        </p>
      )}
      <button className="primary wide" disabled={preview || state === "wait"}>
        {state === "wait" ? <LoaderCircle /> : "ارسال درخواست"}
        <ArrowUpLeft />
      </button>
      {state && state !== "wait" && (
        <span className="wide" role="alert">
          {state}
        </span>
      )}
    </form>
  );
}
export default function Home({ items, settings: s, preview }) {
  const [open, menu] = useState(false),
    [active, mark] = useState("top"),
    [cat, choose] = useState("همه");
  const hero = useRef(null);
  const work = items.filter((i) => i.kind === "پروژه"),
    services = items.filter((i) => i.kind === "خدمت");
  useEffect(() => {
    const update = () =>
      mark(
        [...links, ["contact"]]
          .filter(
            ([id]) =>
              document.getElementById(id)?.getBoundingClientRect().top <= 155,
          )
          .at(-1)?.[0] || "top",
      );
    const escape = (e) => {
      if (e.key === "Escape") menu(false);
    };
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href="#top" aria-label="سازنو وب" onClick={() => menu(false)}>
            <img className="logo" src="/logo.webp" alt="SazenoWeb" />
          </a>
          <nav className={open ? "show" : ""}>
            {links.map(([id, label]) => (
              <a
                aria-current={active === id ? "location" : undefined}
                href={"#" + id}
                key={id}
                onClick={() => menu(false)}
              >
                {label}
              </a>
            ))}
          </nav>
          <a href="#contact" onClick={() => menu(false)} className="outline">
            شروع پروژه <ArrowUpLeft size={18} />
          </a>
          <button
            aria-expanded={open}
            aria-label="منو"
            className="hamburger"
            onClick={() => menu(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section
          id="top"
          ref={hero}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") {
              const b = hero.current.getBoundingClientRect();
              hero.current.style.setProperty(
                "--x",
                (e.clientX / b.width - 0.5) * 18 + "px",
              );
              hero.current.style.setProperty(
                "--y",
                ((e.clientY - b.top) / b.height - 0.5) * 14 + "px",
              );
            }
          }}
        >
          <div className="cosmos">
            <img src="/space.webp" fetchPriority="high" alt="" />
            <Stars />
          </div>
          <div className="wrap">
            <div className="copy">
              <div className="kicker">
                <i />
                استودیوی طراحی و توسعه وب
              </div>
              <h1>
                {s.heading}
                <br />
                <span>{s.accent}</span>
              </h1>
              <p>{s.intro}</p>
              <div className="actions">
                <a href="#works" className="primary">
                  مشاهده نمونه‌کارها <ArrowLeft size={20} />
                </a>
                <a href="#contact" className="secondary">
                  <MessageCircle size={19} />
                  گفتگو درباره پروژه
                </a>
              </div>
            </div>
          </div>
          <a className="scroll" href="#works" aria-label="پایین صفحه">
            <Mouse size={21} />
          </a>
        </section>
        <section className="wrap block" id="works">
          <div className="row">
            <div>
              <small>پروژه‌ها</small>
              <h2>نمونه‌کارهای منتخب</h2>
            </div>
            <div className="tabs">
              {[
                "همه",
                ...new Set(work.map((i) => i.category).filter(Boolean)),
              ].map((x) => (
                <button
                  key={x}
                  aria-pressed={cat === x}
                  onClick={() => choose(x)}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="cards">
            {work
              .filter((i) => cat === "همه" || cat === i.category)
              .map((i) => (
                <a className="project" key={i.id} href={"/work/" + i.id}>
                  <div className="cover">
                    <img src={i.image || "/space.webp"} alt={i.title} />
                    {i.concept && <em>طرح مفهومی</em>}
                  </div>
                  <div className="row">
                    <div>
                      <h3>{i.title}</h3>
                      <span>{i.category}</span>
                    </div>
                    <b>
                      <ArrowUpLeft />
                    </b>
                  </div>
                </a>
              ))}
          </div>
          {!work.length && <p>پروژه‌های تازه به‌زودی منتشر می‌شوند.</p>}
        </section>
        <section className="wrap block" id="services">
          <small>خدمات</small>
          <h2>چه کاری برایتان انجام می‌دهیم؟</h2>
          <div className="cards">
            {services.map((i, n) => {
              const Icon = [Layers, CodeXml, Orbit][n % 3];
              return (
                <article key={i.id} className="panel">
                  <Icon size={34} />
                  <h3>{i.title}</h3>
                  <p>{i.body}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="wrap block split" id="about">
          <div>
            <small>درباره ما</small>
            <h2>دو نفر پشت سازنو وب</h2>
            <p>{s.about}</p>
            <a className="textlink" href="#contact">
              با ما آشنا شوید <ArrowLeft />
            </a>
          </div>
          <div className="brand">
            <img src="/logo.webp" alt="نشان سازنو وب" loading="lazy" />
          </div>
        </section>
        <section className="wrap block split" id="faq">
          <div>
            <small>پیش از همکاری</small>
            <h2>سوالات متداول</h2>
          </div>
          <div>
            {items
              .filter((i) => i.kind === "پرسش")
              .map((i) => (
                <details key={i.id}>
                  <summary>
                    {i.title}
                    <Plus />
                  </summary>
                  <p>{i.body}</p>
                </details>
              ))}
          </div>
        </section>
        <section className="wrap block split" id="contact">
          <div>
            <small>شروع پروژه</small>
            <h2>از ایده‌تان بگویید.</h2>
            <p>
              برای بررسی زمان و هزینه، کمی دربارهٔ پروژه بنویسید و یک راه تماس
              بگذارید.
            </p>
            {s.email && (
              <a className="textlink" href={"mailto:" + s.email}>
                {s.email}
              </a>
            )}
            {s.social && (
              <a className="textlink" href={s.social}>
                شبکه اجتماعی <ArrowUpLeft />
              </a>
            )}
          </div>
          <ProjectForm types={services.map((i) => i.title)} preview={preview} />
        </section>
      </main>
      <footer className="wrap row">
        <span dir="ltr">© SazenoWeb</span>
        <a href="#top">
          بازگشت به بالا <ArrowUp size={16} />
        </a>
      </footer>
    </>
  );
}
