"use client";
import { useState, useRef, useEffect, Component } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
class Safe extends Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
function useVisible(ref) {
  const [visible, set] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => set(e.isIntersecting));
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return visible;
}
export function Showroom({ items, paused }) {
  const box = useRef(),
    drag = useRef(),
    visible = useVisible(box);
  const [Device, load] = useState(null),
    [index, set] = useState(0),
    [angle, turn] = useState(-0.27);
  useEffect(() => {
    if (
      visible &&
      !Device &&
      document.createElement("canvas").getContext("webgl2")
    )
      import("./notebook").then((m) => load(() => m.default)).catch(() => {});
  }, [visible, Device]);
  const item = items[index % items.length];
  const src = item?.image || "/space.webp";
  return (
    <div ref={box} className="showroom">
      {item && (
        <>
          <div className="describe">
            <small>
              {item.concept ? "طرح مفهومی · " : ""}
              {item.category}
            </small>
            <h3 aria-live="polite">{item.title}</h3>
            <p>{item.body}</p>
            <a href={"/work/" + item.id} className="textlink">
              جزئیات پروژه <ArrowLeft />
            </a>
            {items.length > 1 && (
              <div className="switcher">
                <button
                  aria-label="پروژه قبلی"
                  onClick={() => set((index + items.length - 1) % items.length)}
                >
                  <ArrowRight />
                </button>
                <span dir="ltr">
                  {index + 1} / {items.length}
                </span>
                <button
                  aria-label="پروژه بعدی"
                  onClick={() => set((index + 1) % items.length)}
                >
                  <ArrowLeft />
                </button>
              </div>
            )}
          </div>
          <div
            className="stage"
            tabIndex={0}
            role="group"
            aria-label="چرخش لپ‌تاپ با کشیدن یا کلیدهای چپ و راست"
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                turn(angle + (e.key === "ArrowLeft" ? -0.2 : 0.2));
              }
            }}
            onPointerDown={(e) => {
              drag.current = [e.clientX, angle];
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current)
                turn(drag.current[1] + (e.clientX - drag.current[0]) * 0.012);
            }}
            onLostPointerCapture={() => (drag.current = null)}
            onDoubleClick={() => turn(-0.27)}
          >
            <img draggable={false} src={src} alt={item.title} />
            {Device && (
              <Safe>
                <Device
                  key={src}
                  src={src}
                  angle={angle}
                  moving={!paused && visible}
                />
              </Safe>
            )}
          </div>
        </>
      )}
    </div>
  );
}
export function Field({ paused, globe = false }) {
  const ref = useRef(),
    visible = useVisible(ref);
  useEffect(() => {
    if (!visible) return;
    const c = ref.current,
      ctx = c.getContext("2d");
    let raf,
      last = 0;
    function paint(now) {
      if (!paused) raf = requestAnimationFrame(paint);
      if (now && now - last < 42) return;
      last = now;
      const t = paused ? 0 : now * 0.00037,
        w = c.width,
        h = c.height;
      ctx.clearRect(0, 0, w, h);
      if (globe) {
        for (let i = 0; i < 2400; i++) {
          const y = 1 - (2 * i) / 2400,
            a = i * 2.39996 + t,
            r = Math.sqrt(1 - y * y),
            x = r * Math.cos(a),
            z = r * Math.sin(a),
            s = (h * 0.42) / (1 - z * 0.12);
          ctx.globalAlpha = 0.13 + 0.87 * Math.max(0, z);
          ctx.fillStyle = x + y * 0.32 > 0 ? "#b784ff" : "#72cbff";
          const size = 2.3 + z * 1.3;
          ctx.fillRect(
            w * 0.5 + s * (0.94 * x - 0.34 * y),
            h * 0.5 + s * (0.34 * x + 0.94 * y),
            size,
            size,
          );
        }
      } else {
        for (let row = 0; row < 25; row++) {
          ctx.globalAlpha = 0.13 + row * 0.014;
          ctx.strokeStyle = "hsl(" + (219 + row * 2) + " 100% 69%)";
          ctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const p = (x / w) * 8 + row * 0.074 + t;
            ctx.lineTo(
              x,
              h *
                (0.41 +
                  0.19 * Math.sin(p) +
                  0.1 * Math.cos(p * 1.8 + t) +
                  row * 0.011),
            );
          }
          ctx.stroke();
        }
      }
    }
    const ro = new ResizeObserver(() => {
      c.width = c.clientWidth * 1.5;
      c.height = c.clientHeight * 1.5;
      cancelAnimationFrame(raf);
      paint(0);
    });
    ro.observe(c);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [visible, globe, paused]);
  return (
    <canvas
      aria-hidden="true"
      className={globe ? "world" : "ocean"}
      ref={ref}
    />
  );
}
export function Glow({ paused }) {
  const ref = useRef();
  useEffect(() => {
    if (paused) return;
    const move = (e) => {
      if (e.pointerType === "mouse")
        ref.current.style.transform =
          "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [paused]);
  return (
    <div
      ref={ref}
      hidden={paused}
      className="pointerLight"
      aria-hidden="true"
    />
  );
}
