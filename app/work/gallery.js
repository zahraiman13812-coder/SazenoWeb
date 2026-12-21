"use client";
import Atrium from "../atrium";
import { useRef } from "react";
import { Expand, X, ArrowLeft, ArrowRight, ArrowUpLeft } from "lucide-react";
export default function Gallery({ item: i, next, onNavigate }) {
  const modal = useRef(null);
  const image = i.image || "/space.webp";
  function navigate(e, id, location) {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(id, location);
    }
  }
  return (
    <main className="wrap detail">
      <Atrium paused/>
      <div className="row">
        <a
          className="textlink"
          href="/#works"
          onClick={(e) => navigate(e, null, "works")}
        >
          <ArrowRight size={18} />
          همهٔ نمونه‌کارها
        </a>
        <img src="/logo.webp" width="70" height="70" alt="سازینو وب" />
      </div>
      <small>
        {i.category}
        {i.concept ? " · طرح مفهومی" : ""}
      </small>
      <h1>{i.title}</h1>
      <div className="pills">
        {i.tags
          .split(/[,،]/)
          .filter((t) => t.trim())
          .map((t, j) => (
            <bdi key={j}>{t.trim()}</bdi>
          ))}
      </div>
      <button
        className="zoom"
        aria-label="بزرگ‌نمایی تصویر"
        onClick={() => modal.current.showModal()}
      >
        <img src={image} alt={i.title} />
        <span>
          <Expand size={20} />
        </span>
      </button>
      <dialog
        ref={modal}
        aria-label={i.title}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <button aria-label="بستن" onClick={() => modal.current.close()}>
          <X />
        </button>
        <img src={image} alt={i.title} />
      </dialog>
      <h2>دربارهٔ پروژه</h2>
      <p>{i.body}</p>
      <div className="actions">
        {i.url && (
          <a className="secondary" href={i.url}>
            مشاهدهٔ سایت <ArrowUpLeft size={17} />
          </a>
        )}
        <a
          className="primary"
          href="/#contact"
          onClick={(e) => navigate(e, null, "contact")}
        >
          درخواست پروژه مشابه
        </a>
      </div>
      {next && (
        <a
          className="nextwork row"
          onClick={(e) => navigate(e, next.id)}
          href={"/work/" + next.id}
        >
          <div>
            <small>پروژهٔ بعدی</small>
            <h3>{next.title}</h3>
          </div>
          <ArrowLeft />
        </a>
      )}
    </main>
  );
}
