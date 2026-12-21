"use client";
import { useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  Compass,
  Layers,
  CodeXml,
  Rocket,
} from "lucide-react";

const phases = [
  [
    Compass,
    "کشف و برنامه‌ریزی",
    "با یک گفت‌وگو دربارهٔ مخاطب و هدف کسب‌وکار شروع می‌کنیم. مسیرهای اصلی کاربر و اولویت قابلیت‌ها را با هم مشخص می‌کنیم.",
    "نقشهٔ سایت و برنامهٔ اجرا",
  ],
  [
    Layers,
    "طراحی و نمونه‌سازی",
    "قبل از کدنویسی می‌توانید روی نسخهٔ تعاملی کلیک کنید، مسیر خرید یا ثبت‌نام را طی کنید و بازخورد بدهید.",
    "نمونهٔ قابل کلیک برای موبایل و دسکتاپ",
  ],
  [
    CodeXml,
    "توسعه و آزمون",
    "رابط کاربری را به پایگاه داده وصل می‌کنیم، سطوح دسترسی را می‌سازیم و مسیرهای مهم را با دادهٔ آزمایشی می‌سنجیم.",
    "نسخهٔ آزمایشی برای بررسی شما",
  ],
  [
    Rocket,
    "انتشار و تحویل",
    "نسخهٔ تأییدشده را روی دامنه منتشر می‌کنیم و کار با بخش مدیریت را با مثال‌های واقعی سایت به شما نشان می‌دهیم.",
    "سایت آنلاین و راهنمای مدیریت",
  ],
];
export function Process() {
  const [step, select] = useState(0);
  const [Icon, title, description, delivery] = phases[step];
  return (
    <section className="wrap block process">
      <small>مسیر همکاری</small>
      <h2>از اولین گفت‌وگو تا انتشار</h2>
      <div className="timeline">
        <div className="phaseMenu">
          {phases.map(([, label], i) => (
            <button
              key={i}
              aria-pressed={i === step}
              aria-controls="phase-view"
              onClick={() => select(i)}
            >
              <bdi>0{i + 1}</bdi>
              {label}
              <ChevronLeft size={17} />
            </button>
          ))}
        </div>
        <div id="phase-view" aria-live="polite">
          <div key={step} className="phase">
            <Icon size={34} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
            <strong>{delivery}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Threads({ mode }) {
  return (
    <svg
      viewBox="0 0 360 120"
      className="threads"
      aria-hidden="true"
      fill="none"
    >
      {Array.from({ length: 24 }, (_, j) => {
        const f = j / 23;
        const d = [
          `M-12 ${24 + f * 72} C98 ${-30 + f * 185} 200 ${185 - f * 250} 372 ${92 - f * 55}`,
          `M-5 ${108 - f * 38} L85 ${60 + f * 45} L188 ${8 + f * 66} L260 ${66 + f * 45} L372 ${20 + f * 56}`,
          `M-5 ${60 + f * 42} Q82 ${-98 + f * 158} 175 60 T375 ${36 + f * 40}`,
        ][mode % 3];
        return (
          <path
            key={j}
            d={d}
            stroke={`hsl(${211 + (mode % 3) * 14 + f * 63} 100% ${62 + f * 16}%)`}
            strokeWidth=".95"
            opacity={0.45 + f * 0.55}
          />
        );
      })}
    </svg>
  );
}
export function Inquiry({ label }) {
  return (
    <a
      className="inquiry"
      href="#contact"
      onClick={() => {
        const select = document.querySelector("#contact select");
        if (select) select.value = label;
      }}
    >
      گفت‌وگو دربارهٔ این خدمت <ArrowLeft size={16} />
    </a>
  );
}
