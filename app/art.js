"use client";
import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
export default function Art({ paused }) {
  const ref = useRef(null),
    instance = useRef(null),
    stop = useRef(paused);
  const [style, select] = useState(0);
  function change(n) {
    const index = (style + n + 3) % 3;
    instance.current?.choose(index);
    select(index);
  }
  const [ready, set] = useState(false);
  useEffect(() => {
    stop.current = paused;
    instance.current?.toggle(paused);
  }, [paused]);
  useEffect(() => {
    let alive = true;
    const canvas = ref.current;
    function lost(e) {
      e.preventDefault();
      set(false);
    }
    function restored() {
      set(true);
    }
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    import("./sculpture")
      .then(({ mount }) => {
        if (alive) {
          instance.current = mount(canvas, stop.current);
          set(!!instance.current);
        }
      })
      .catch(() => {
        if (alive) set(false);
      });
    return () => {
      alive = false;
      instance.current?.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, []);
  return (
    <div className={"art" + (ready ? " loaded" : "")}>
      <img src="/glass.webp" alt="" fetchPriority="high" />
      <canvas
        ref={ref}
        tabIndex={ready ? 0 : -1}
        aria-label="مدل سه‌بعدی سازینو، با کشیدن یا کلیدهای جهت بچرخانید"
      />
      {ready && (
        <div className="art-controls">
          <button aria-label="مدل قبلی" onClick={() => change(-1)}>
            <ChevronLeft size={17} />
          </button>
          <span className="drag" aria-live="polite">
            <MoveHorizontal size={17} />
            {
              [
                paused
                  ? "برای چرخاندن بکشید"
                  : "برای ورود به راهرو اسکرول کنید",
                "ستارهٔ پنج‌پر",
                "مدار هفت‌پر",
              ][style]
            }
          </span>
          <button aria-label="مدل بعدی" onClick={() => change(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
