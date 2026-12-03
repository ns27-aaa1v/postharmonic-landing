import { type CSSProperties, useEffect, useState } from "react";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Stagger index for entrance animations. */
export const d = (i: number) => ({ "--i": i }) as CSSProperties;

/** Counts up to `to` while `on`, from zero each time. */
export function Count({ to, on, ms = 1400, decimals = 0, prefix = "", suffix = "", delay = 0 }: {
  to: number; on: boolean; ms?: number; decimals?: number; prefix?: string; suffix?: string; delay?: number;
}) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) return setV(0);
    if (still()) return setV(to);
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));
      setV(to * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, to, ms, delay]);
  return <>{prefix}{v.toFixed(decimals)}{suffix}</>;
}

/** Types lines one after another while `on`; starts over each time. */
export function useTyped(lines: readonly string[], on: boolean, cps = 60, pause = 240, wait = 700): string[] {
  const [out, setOut] = useState<string[]>([]);
  useEffect(() => {
    if (!on) return setOut([]);
    if (still()) return setOut([...lines]);
    let line = 0, ch = 0, t = 0;
    const step = () => {
      if (line >= lines.length) return;
      ch++;
      setOut([...lines.slice(0, line), lines[line].slice(0, ch)]);
      if (ch >= lines[line].length) { line++; ch = 0; t = window.setTimeout(step, pause); }
      else t = window.setTimeout(step, 1000 / cps);
    };
    t = window.setTimeout(step, wait);
    return () => clearTimeout(t);
  }, [on, lines, cps, pause, wait]);
  return out;
}

/** Types a phrase, holds it, deletes it, moves on, for as long as `on`.
 *  Returns the text so far, which phrase it is, and whether it is complete. */
export function useCycle(phrases: readonly string[], on: boolean): [string, number, boolean] {
  const [state, setState] = useState<[string, number, boolean]>(["", 0, false]);
  useEffect(() => {
    if (!on) return setState(["", 0, false]);
    if (still()) return setState([phrases[0], 0, true]);
    let p = 0, ch = 0, dir = 1, t = 0;
    const step = () => {
      const full = phrases[p];
      ch += dir;
      setState([full.slice(0, ch), p, dir > 0 && ch >= full.length]);
      if (dir > 0 && ch >= full.length) { dir = -1; t = window.setTimeout(step, 4200); return; }
      if (dir < 0 && ch <= 0) { dir = 1; p = (p + 1) % phrases.length; t = window.setTimeout(step, 350); return; }
      t = window.setTimeout(step, dir > 0 ? 42 : 10);
    };
    t = window.setTimeout(step, 900);
    return () => clearTimeout(t);
  }, [on, phrases]);
  return state;
}

/** Words that rise out of a mask, one after another. */
export function Words({ text, from = 0, className }: { text: string; from?: number; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span className="w" aria-hidden="true"><span style={d(from + i)}>{w}</span></span>{" "}
        </span>
      ))}
    </span>
  );
}
