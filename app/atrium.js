"use client";
import { useEffect, useRef, useState } from "react";
export default function Atrium({ paused = false }) {
  const ref = useRef(null);
  const [live, set] = useState(false);
  useEffect(() => {
    if (paused) {
      set(false);
      return;
    }
    const controller = new AbortController(),
      signal = controller.signal;
    const canvas = ref.current;
    function fail() {
      set(false);
      controller.abort();
    }
    canvas.addEventListener("webglcontextlost", fail, { signal });
    import("./corridor")
      .then(({ walk }) => walk(canvas, signal))
      .then(() => {
        if (!signal.aborted) set(true);
      })
      .catch((error) => {
        if (!signal.aborted) {
          console.warn("Atrium unavailable", error);
          fail();
        }
      });
    return () => controller.abort();
  }, [paused]);
  return (
    <div
      className={"atrium" + (live && !paused ? " touring" : "")}
      aria-hidden="true"
    >
      <img src="/sponza.webp" alt="" decoding="async" />
      <canvas ref={ref} />
    </div>
  );
}
