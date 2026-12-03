/// <reference types="vite/client" />
// Deck engine: a fixed 1920×1080 stage scaled to fit, slides with numbered build steps.
// Keys: → ↓ Space PageDown Enter = next step · ← ↑ PageUp Backspace = back · Home/End · 1–9 jump · F fullscreen · N notes.
// Click right two-thirds = next, left third = back. Swipe and wheel work too.
// URL hash #3.2 = slide 3, step 2 (1-based slide, 0-based step). ?capture turns transitions off for screenshots.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Slide = {
  id: string;
  title: string;
  steps: number;
  notes: string;
  /** Background glow positions (percent of the viewport) for this slide. */
  sky: { g1: [number, number]; g2: [number, number]; g3: [number, number]; floor?: number };
  render: () => ReactNode;
};

const StepCtx = createContext(-1);
export const useStep = () => useContext(StepCtx);
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Fx = "rise" | "left" | "right" | "fade" | "blur" | "pop" | "stamp" | "phone" | "growx";

/** Reveal: visible once the slide's step reaches `s` (and, with `out`, dims from that step on). */
export function R({ s = 0, fx = "rise", d = 0, out, className = "", style, children, as: Tag = "div" }: {
  s?: number; fx?: Fx; d?: number; out?: number; className?: string; style?: CSSProperties; children?: ReactNode; as?: "div" | "span" | "li";
}) {
  const step = useStep();
  const on = step >= s;
  const dimmed = out !== undefined && step >= out;
  return (
    <Tag className={`fx fx-${fx} ${on ? "in" : ""} ${out !== undefined ? "dim" : ""} ${dimmed ? "out" : ""} ${className}`} style={{ ...style, ["--d" as string]: `${d}ms` }}>
      {children}
    </Tag>
  );
}

/** Number that counts up when its step is reached. */
export function Count({ to, s = 0, dec = 0, dur = 1300, prefix = "", suffix = "" }: { to: number; s?: number; dec?: number; dur?: number; prefix?: string; suffix?: string }) {
  const step = useStep();
  const on = step >= s;
  const [v, setV] = useState(on ? to : 0);
  useEffect(() => {
    if (!on) { setV(0); return; }
    if (reduced() || document.documentElement.classList.contains("capture")) { setV(to); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, to, dur]);
  return <>{prefix}{v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}{suffix}</>;
}

function parseHash(slides: Slide[]): [number, number] {
  const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/);
  if (!m) return [0, 0];
  const i = Math.min(slides.length - 1, Math.max(0, Number(m[1]) - 1));
  const step = Math.min(slides[i].steps - 1, Math.max(0, Number(m[2] ?? 0)));
  return [i, step];
}

export function Deck({ slides }: { slides: Slide[] }) {
  const [[index, step], setPos] = useState<[number, number]>(() => parseHash(slides));
  const [scale, setScale] = useState(1);
  const [notes, setNotes] = useState(false);
  const [hint, setHint] = useState(true);
  const viewport = useRef<HTMLDivElement>(null);
  const capture = new URLSearchParams(location.search).has("capture");

  useLayoutEffect(() => {
    if (capture) document.documentElement.classList.add("capture");
    const fit = () => setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [capture]);

  const go = useCallback((dir: 1 | -1) => {
    setPos(([i, s]) => {
      if (dir > 0) {
        if (s < slides[i].steps - 1) return [i, s + 1];
        if (i < slides.length - 1) return [i + 1, 0];
        return [i, s];
      }
      if (s > 0) return [i, s - 1];
      if (i > 0) return [i - 1, slides[i - 1].steps - 1];
      return [i, s];
    });
  }, [slides]);
  const jump = useCallback((i: number) => setPos([Math.max(0, Math.min(slides.length - 1, i)), 0]), [slides]);

  // keep the hash in sync (so a reload or a shared link lands on the same build step)
  useEffect(() => { history.replaceState(null, "", `${location.pathname}${location.search}#${index + 1}.${step}`); }, [index, step]);
  useEffect(() => {
    const onHash = () => setPos(parseHash(slides));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [slides]);
  useEffect(() => { const t = setTimeout(() => setHint(false), 5000); return () => clearTimeout(t); }, []);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); go(1); }
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); go(-1); }
      else if (k === "Home") jump(0);
      else if (k === "End") setPos([slides.length - 1, slides[slides.length - 1].steps - 1]);
      else if (/^[1-9]$/.test(k)) jump(Number(k) - 1);
      else if (k === "f" || k === "F") {
        if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.();
      } else if (k === "n" || k === "N") setNotes((n) => !n);
      else return;
      setHint(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, jump, slides]);

  // wheel (one step per gesture), swipe, pointer parallax
  useEffect(() => {
    const el = viewport.current!;
    let acc = 0, lock = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now < lock) return;
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) > 50) { go(acc > 0 ? 1 : -1); acc = 0; lock = now + 650; }
    };
    let sx = 0, sy = 0, swiped = false;
    const onTouchStart = (e: TouchEvent) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false; };
    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 50) { swiped = true; go((Math.abs(dx) > Math.abs(dy) ? -dx : -dy) > 0 ? 1 : -1); }
    };
    const onClick = (e: MouseEvent) => {
      if (swiped) return;
      if ((e.target as HTMLElement).closest("a,button,.notes")) return;
      go(e.clientX < window.innerWidth / 3 ? -1 : 1);
    };
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (reduced() || e.pointerType !== "mouse") return;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        el.style.setProperty("--px", ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3));
        el.style.setProperty("--py", ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3));
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("click", onClick);
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("click", onClick);
      el.removeEventListener("pointermove", onMove);
    };
  }, [go]);

  const cur = slides[index];
  const glow = (k: "g1" | "g2" | "g3") => ({ ["--gx" as string]: `${cur.sky[k][0]}vw`, ["--gy" as string]: `${cur.sky[k][1]}vh` }) as CSSProperties;

  return (
    <div ref={viewport} className="viewport" style={{ ["--floor" as string]: cur.sky.floor ?? 0.45 } as CSSProperties}>
      <div className="sky" aria-hidden>
        <div className="glow g1" style={glow("g1")} />
        <div className="glow g2" style={glow("g2")} />
        <div className="glow g3" style={glow("g3")} />
        <Stars />
        <div className="floor" />
      </div>

      <main className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }} aria-live="polite">
        {slides.map((sl, i) => {
          const pos = i === index ? "active" : i < index ? "before" : "after";
          // slides behind us stay fully built; slides ahead start empty so they build in on arrival
          const s = i === index ? step : i < index ? sl.steps - 1 : -1;
          return (
            <section key={sl.id} className={`slide ${pos}`} aria-hidden={i !== index} aria-label={`${i + 1}. ${sl.title}`}>
              <StepCtx.Provider value={s}>{Math.abs(i - index) <= 1 ? <sl.render /> : null}</StepCtx.Provider>
            </section>
          );
        })}

        {/* HUD lives on the stage so it scales with it */}
        <div className="hud" style={{ left: 130, top: 48 }}>
          <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 34 }} />
        </div>
        <div className="hud mono text-muted" style={{ right: 130, top: 52, fontSize: 18, letterSpacing: ".12em" }}>
          <span className="hint" style={{ opacity: hint ? 1 : 0, marginRight: 28 }}>→ / SPACE TO STEP · F FULL SCREEN</span>
          <span className="text-ink">{String(index + 1).padStart(2, "0")}</span> / {String(slides.length).padStart(2, "0")}
        </div>
        <nav className="hud progress" style={{ left: 130, bottom: 50 }} aria-label="Slides">
          {slides.map((sl, i) => {
            const fill = i < index ? 1 : i === index ? (step + 1) / sl.steps : 0;
            return (
              <button key={sl.id} className={i < index ? "done" : ""} onClick={() => jump(i)} aria-label={`Go to slide ${i + 1}: ${sl.title}`} aria-current={i === index}>
                <span style={{ transform: `scaleX(${fill})` }} />
              </button>
            );
          })}
        </nav>
        <div className="hud mono text-muted" style={{ right: 130, bottom: 42, fontSize: 18, letterSpacing: ".12em", textTransform: "uppercase" }}>{cur.title}</div>
      </main>

      {notes && (
        <aside className="notes" aria-label="Speaker notes">
          <div className="mono text-indigo" style={{ fontSize: 14, letterSpacing: ".12em", marginBottom: 6 }}>
            SPEAKER NOTES · {index + 1}/{slides.length} · STEP {step + 1}/{cur.steps} · N TO HIDE
          </div>
          {cur.notes}
        </aside>
      )}
    </div>
  );
}

function Stars() {
  const [stars] = useState(() =>
    Array.from({ length: 46 }, (_, i) => ({
      left: `${(i * 37.3) % 100}%`, top: `${(i * 53.7) % 62}%`,
      delay: `${(i * 0.37) % 4}s`, size: i % 7 === 0 ? 4 : 2,
    })),
  );
  return (
    <div className="stars">
      {stars.map((s, i) => <i key={i} style={{ left: s.left, top: s.top, animationDelay: s.delay, width: s.size, height: s.size }} />)}
    </div>
  );
}
