"use client";
import { useEffect, useRef } from "react";
export default function Stars() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let f,
      w,
      h,
      visible = false,
      last = 0,
      clock = 0;
    const points = Array.from({ length: 155 }, (_, i) => [
      Math.sin(i * 13.4),
      Math.cos(i * 37.31),
      i / 155,
    ]);
    function paint(now) {
      if (!visible || media.matches) return;
      f = requestAnimationFrame(paint);
      if (now - last < 33) return;
      clock += Math.min(now - last, 50);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const [x, y, z] of points) {
        const t = (z + clock / 125000) % 1,
          depth = 1.5 - t;
        const u = w * ((w > 800 ? 0.275 : 0.34) + (x * 0.85) / depth),
          v = h * (0.51 + (y * 0.62) / depth);
        if (
          (u - w * (w > 800 ? 0.275 : 0.34)) ** 2 + (v - h * 0.51) ** 2 <
          (h * 0.16) ** 2
        )
          continue;
        ctx.fillStyle =
          "rgba(185,201,255," + 0.65 * Math.sin(t * Math.PI) + ")";
        ctx.beginPath();
        ctx.arc(u, v, 0.62 / depth, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function update() {
      cancelAnimationFrame(f);
      if (visible && !media.matches) f = requestAnimationFrame(paint);
    }
    const ro = new ResizeObserver(() => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    ro.observe(canvas);
    io.observe(canvas);
    media.addEventListener("change", update);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(f);
      media.removeEventListener("change", update);
    };
  }, []);
  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}
    />
  );
}
