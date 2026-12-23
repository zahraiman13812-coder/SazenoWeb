"use client";
import { Cards } from "./blog/journal";
import { Process, Threads, Inquiry } from "./studio";
import { Showroom, Field, Glow } from "./effects";
import SpotlightCard from "./SpotlightCard";
import Atrium from "./atrium";
import Art from "./art";
import { Pause, Play } from "lucide-react";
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
          placeholder="مثلاً یک فروشگاه با امکان مقایسهٔ محصولات…"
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
export default function Home({ items, settings: s, posts = [], preview }) {
  const [open, menu] = useState(false),
    [active, mark] = useState("top"),
    [cat, choose] = useState("همه");
  const [paused, pause] = useState(true);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const handle = () => pause(m.matches);
    handle();
    m.addEventListener("change", handle);
    return () => m.removeEventListener("change", handle);
  }, []);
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
    const observe = new IntersectionObserver(
      (entries) => {
        for (const row of entries) {
          if (!row.isIntersecting) continue;
          row.target.classList.add("visible");
          observe.unobserve(row.target);
        }
      },
      { rootMargin: "0px 0px -3% 0px" },
    );
    document.querySelectorAll("main .block").forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("rise");
        observe.observe(el);
      }
    });
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("keydown", escape);
    return () => {
      observe.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <>
      <Atrium paused={paused} />
      <Glow paused={paused} />
      <header>
        <div className="reading" aria-hidden="true"></div>
        <div className="wrap bar">
          <a href="#top" aria-label="سازینو وب" onClick={() => menu(false)}>
            <img className="logo" src="/logo.webp" alt="SazenoWeb" />
          </a>
          <nav className={open ? "show" : ""}>
            {posts.length > 0 && <a href="/blog">مقالات</a>}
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
          <button
            type="button"
            className="outline motion"
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
            {paused ? "پخش حرکت" : "توقف حرکت"}
          </button>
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
        <section id="top" className={paused ? "still" : ""}>
          <div className="cosmos" aria-hidden="true"></div>
          <Art paused={paused} />
          <div className="wrap">
            <div className="copy">
              <div className="kicker">
                <i />
                استودیوی طراحی و توسعهٔ وب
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
                  تماس با ما
                </a>
              </div>
            </div>
          </div>
          <a className="scroll" href="#works" aria-label="پایین صفحه">
            <Mouse size={21} />
          </a>
        </section>
        <div className="passage">
          <a href="#works">
            رفتن به نمونه‌کارها <ArrowLeft size={17} />
          </a>
        </div>
        <div className="belowAtrium">
          <section className="wrap block" id="works">
            <div className="row">
              <div>
                <small>ویترین سازینو</small>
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
            {work.length > 0 && (
              <Showroom
                key={cat}
                paused={paused}
                items={work.filter((i) => cat === "همه" || cat === i.category)}
              />
            )}
            <div className="cards">
              {work
                .filter((i) => cat === "همه" || cat === i.category)
                .map((i) => (
                  <a
                    className="project"
                    onPointerMove={(e) => {
                      if (paused || e.pointerType !== "mouse") return;
                      const el = e.currentTarget,
                        rect = el.getBoundingClientRect();
                      const x = (e.clientX - rect.left) / rect.width,
                        y = (e.clientY - rect.top) / rect.height;
                      el.style.setProperty("--rx", (0.5 - y) * 10 + "deg");
                      el.style.setProperty("--ry", (x - 0.5) * 12 + "deg");
                      el.style.setProperty("--cx", x * 100 + "%");
                      el.style.setProperty("--cy", y * 100 + "%");
                    }}
                    onPointerLeave={(e) =>
                      e.currentTarget.removeAttribute("style")
                    }
                    key={i.id}
                    href={"/work/" + i.id}
                  >
                    <div className="cover">
                      <img
                        loading="lazy"
                        src={i.image || "/space.webp"}
                        alt={i.title}
                      />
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
                  <SpotlightCard
                    key={i.id}
                    className="panel"
                    spotlightColor="#a394ff"
                    intensity={paused ? 0 : 0.24}
                    borderGlow={paused ? 0 : 0.82}
                  >
                    <Threads mode={n} />
                    <div className="prism">
                      <Icon size={31} />
                    </div>
                    <h3>{i.title}</h3>
                    <p>{i.body}</p>
                    <Inquiry label={i.title} />
                  </SpotlightCard>
                );
              })}
            </div>
          </section>
          <section className="wrap block split" id="about">
            <div>
              <small>درباره ما</small>
              <h2>تیم سازینو</h2>
              <p>{s.about}</p>
              <a className="textlink" href="#contact">
                ارتباط با تیم <ArrowLeft />
              </a>
            </div>
            <div className="brand">
              <Field paused={paused} globe />
            </div>
          </section>
          <Process />
          {posts.length > 0 && (
            <section className="wrap block magazine" id="articles">
              <div className="row">
                <h2>تازه‌ترین مقاله‌ها</h2>
                <a className="textlink" href="/blog">
                  همهٔ مقاله‌ها <ArrowLeft size={17} />
                </a>
              </div>
              <Cards posts={posts} />
            </section>
          )}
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
              <small>تماس با ما</small>
              <h2>از ایده‌تان بگویید.</h2>
              <p>
                کمی از هدف و امکانات مدنظرتان بنویسید. برای بررسی زمان و هزینه
                از طریق راه ارتباطی که می‌گذارید با شما تماس می‌گیریم.
              </p>
              <div className="contact-wave">
                <Threads mode={0} />
              </div>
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
            <ProjectForm
              types={services.map((i) => i.title)}
              preview={preview}
            />
          </section>
        </div>
      </main>
      <Field paused={paused} />
      <footer className="wrap row">
        <a href="#top" className="signature">
          <img src="/logo.webp" width="62" height="62" alt="سازینو وب" />
          <span dir="ltr">© SazenoWeb</span>
        </a>
        <a href="#top">
          بازگشت به بالا <ArrowUp size={16} />
        </a>
      </footer>
    </>
  );
}
