import { useCallback, useEffect, useRef, useState } from "react";
import { type Backdrop, mountBackdrop } from "./backdrop";
import { Mark } from "./logo";
import { Hero, MapSlide, Plan, Price, Problem, Run, Verdict, Watch } from "./slides";

/** One entry per slide: its backdrop scene is its index. */
const slides = [
  { id: "ask", name: "Ask", theme: "dark", View: Hero, caption: "Example questions and what a run would cost" },
  { id: "problem", name: "Problem", theme: "dark", View: Problem, caption: "What testing one idea takes today" },
  { id: "map", name: "Map", theme: "light", View: MapSlide, caption: "Sources found and read by Keenable" },
  { id: "plan", name: "Plan", theme: "dark", View: Plan, caption: "Question, hypotheses, experiments, each priced in GPU minutes" },
  { id: "run", name: "Run", theme: "split", View: Run, caption: "Claude Code in a Boat VM, jobs on a Verda H100" },
  { id: "verdict", name: "Verdict", theme: "dark", View: Verdict, caption: "Measured against a baseline, cited to the map" },
  { id: "watch", name: "Watch", theme: "dark", View: Watch, caption: "Papers on your topic before and after your run" },
  { id: "price", name: "Price", theme: "dark", View: Price, caption: "Checkout and credits through CREEM" },
] as const;

const pad = (n: number) => String(n).padStart(2, "0");
const fromHash = () => Math.max(0, slides.findIndex((s) => `#${s.id}` === location.hash));

export function App() {
  const [index, setIndex] = useState(fromHash);
  const [prev, setPrev] = useState(-1);
  const [dir, setDir] = useState(1);
  const canvas = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<Backdrop | null>(null);
  const lock = useRef(0);
  const current = useRef(index);

  const go = useCallback((to: number) => {
    const k = Math.max(0, Math.min(slides.length - 1, to));
    if (k === current.current || performance.now() < lock.current) return;
    lock.current = performance.now() + 950;
    setDir(k > current.current ? 1 : -1);
    setPrev(current.current);
    current.current = k;
    setIndex(k);
    backdrop.current?.to(k);
    history.replaceState(null, "", `#${slides[k].id}`);
  }, []);

  // in-page links (#problem, #plan) move the slideshow
  useEffect(() => {
    const onHash = () => go(fromHash());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, [go]);

  // the backdrop
  useEffect(() => {
    try {
      backdrop.current = mountBackdrop(canvas.current!, current.current);
    } catch (e) {
      console.warn("backdrop off:", e);
    }
    if (!backdrop.current) document.documentElement.dataset.webgl = "off";
    return () => backdrop.current?.destroy();
  }, []);

  // one gesture, one slide: swallow the rest of a wheel or trackpad swipe
  useEffect(() => {
    let acc = 0, quietUntil = 0, timer = 0;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      clearTimeout(timer);
      timer = window.setTimeout(() => { acc = 0; quietUntil = 0; }, 180);
      if (now < quietUntil) return;
      acc += e.deltaY + e.deltaX;
      if (Math.abs(acc) > 45) {
        go(current.current + Math.sign(acc));
        acc = 0;
        quietUntil = Infinity; // until the gesture goes quiet
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input, textarea")) return;
      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(current.current + 1); }
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(current.current - 1); }
      if (e.key === "Home") go(0);
      if (e.key === "End") go(slides.length - 1);
    };
    let y0 = 0;
    const start = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const end = (e: TouchEvent) => {
      const dy = y0 - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 50) go(current.current + Math.sign(dy));
    };
    addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", key);
    addEventListener("touchstart", start, { passive: true });
    addEventListener("touchend", end, { passive: true });
    return () => {
      removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
      removeEventListener("touchstart", start);
      removeEventListener("touchend", end);
    };
  }, [go]);

  // depth: cards tilt towards the pointer and layers drift by their data-depth
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, y = 0, sx = 0, sy = 0, raf = 0;
    const move = (e: PointerEvent) => { x = e.clientX / innerWidth - 0.5; y = e.clientY / innerHeight - 0.5; };
    const tick = () => {
      sx += (x - sx) * 0.08;
      sy += (y - sy) * 0.08;
      const root = document.querySelector<HTMLElement>(".slide.is-active");
      if (root) {
        root.style.setProperty("--mx", sx.toFixed(4));
        root.style.setProperty("--my", sy.toFixed(4));
      }
      raf = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  const s = slides[index];
  return (
    <div className="app" data-theme={s.theme}>
      <canvas ref={canvas} className="backdrop" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="duotone" colorInterpolationFilters="sRGB">
          {/* luminance mapped from ink (#2c2e3e) to pink, as in the split-rings reference */}
          <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.172 0.98" />
            <feFuncG type="table" tableValues="0.18 0.80" />
            <feFuncB type="table" tableValues="0.243 0.82" />
          </feComponentTransfer>
        </filter>
      </svg>

      <header className="chrome top">
        <a className="mark" href="#ask" onClick={(e) => { e.preventDefault(); go(0); }}>
          <Mark /><span className="wordmark">postharmonic</span>
        </a>
        <nav aria-label="Slides">
          {slides.map((sl, i) => (
            <button key={sl.id} type="button" aria-current={i === index ? "step" : undefined} onClick={() => go(i)}>
              <i style={{ transform: `scaleX(${i < index ? 1 : i === index ? 1 : 0})` }} className={i === index ? "now" : ""} />
              <span className="mono">{pad(i + 1)}</span>
              <span className="name">{sl.name}</span>
            </button>
          ))}
        </nav>
      </header>

      <main data-dir={dir > 0 ? "fwd" : "back"}>
        {slides.map(({ id, View }, i) => (
          <section key={id} id={id} aria-hidden={i !== index} data-enter={["rise", "slide", "drop", "skew"][i % 4]}
            className={`slide s-${id}${i === index ? " is-active" : ""}${i === prev ? " is-leaving" : ""}`}>
            <View on={i === index} />
          </section>
        ))}
      </main>

      <footer className="chrome bottom">
        <p className="caption mono" key={s.id}><b>{pad(index + 1)}</b> {s.caption}</p>
      </footer>
      <button type="button" className="side-arrow prev" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">←</button>
      <button type="button" className="side-arrow next" onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next slide">→</button>
    </div>
  );
}
