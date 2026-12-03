/// <reference types="vite/client" />
// The pitch follows docs/PITCH.md: 9 slides (~3 minutes, bold cut) + a Q&A appendix. Every claim matches README.md / AGENTS.md / docs/brand (test-mode credits, estimates labelled).
import type { CSSProperties } from "react";
import { Count, R, useStep, type Slide } from "./deck";
import { Eyebrow, Icon, Phone, QR, Sparkle, shot } from "./bits";

const LIVE = "https://modengine-production.up.railway.app";
const z = (n: number) => ({ ["--z" as string]: n }) as CSSProperties;

/* ------------------------------------------------------------------ 1 · 2007: the App Store */
function AppStore() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow>NS27 Arctic Express · Keenable × CREEM track</Eyebrow></R>
      <div className="flex flex-1 flex-col justify-center">
        <R s={0} d={120} fx="blur" className="display" style={{ fontSize: 210, lineHeight: 0.9 }}><span className="chrome">2007</span></R>
        <R s={0} d={300} fx="blur" style={{ fontSize: 60, fontWeight: 700, marginTop: 30, lineHeight: 1.2 }}>
          The iPhone launched with <span className="text-spark">NO App Store.</span>
        </R>
        <R s={1} className="text-muted" style={{ fontSize: 40, marginTop: 60 }}>A year later, there was one. It became…</R>
        <R s={2} className="flex items-end gap-8" style={{ marginTop: 18 }}>
          <span className="display holo-text" style={{ fontSize: 150, lineHeight: 0.9, textTransform: "none", paddingBottom: 6 }}>a TRILLION-dollar economy.</span>
        </R>
      </div>
      <R s={2} d={400} fx="fade" className="mono text-muted" style={{ fontSize: 17, letterSpacing: ".06em" }}>
        Apple's App Store ecosystem facilitated ≈ $1.1 trillion in billings and sales in 2022 (Analysis Group, 2023).
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ 2 · the eras of software: the last wall */
const ERAS = [
  { t: "Software in a box", d: "you bought it, it never changed" },
  { t: "It updated itself", d: "the maker changed it for you" },
  { t: "You picked apps from a store", d: "you chose which software" },
];
function Eras() {
  const step = useStep();
  const falls = step >= 2;
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow>Every era moved power closer to you</Eyebrow></R>
      <div className="relative" style={{ marginTop: 90 }}>
        <svg className="absolute" style={{ left: 0, top: 44, width: "100%", height: 8, overflow: "visible" }} viewBox="0 0 1660 8" preserveAspectRatio="none" aria-hidden>
          <path d="M48 4H893" pathLength={1} className={`fx fx-draw ${step >= 0 ? "in" : ""}`} stroke="var(--brand-indigo-bright)" strokeWidth={4} strokeDasharray="1" fill="none" style={{ ["--d" as string]: "200ms" }} />
          <path d="M893 4H1315" pathLength={1} className={`fx fx-draw ${falls ? "in" : ""}`} stroke="var(--brand-holo-lime)" strokeWidth={4} strokeDasharray="1" fill="none" />
        </svg>
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 30 }}>
          {ERAS.map((e, i) => (
            <R key={e.t} s={0} d={250 + i * 220} fx="pop">
              <div className="flex items-center justify-center" style={{ width: 96, height: 96, borderRadius: 30, background: "var(--mod-surface2)", border: "2px solid var(--brand-indigo-bright)", position: "relative", zIndex: 1 }}>
                <span className="display text-indigo" style={{ fontSize: 34 }}>{i + 1}</span>
              </div>
              <div style={{ fontSize: 34, fontWeight: 700, marginTop: 26, lineHeight: 1.2 }}>{e.t}</div>
              <div className="text-muted" style={{ fontSize: 24, marginTop: 10 }}>{e.d}</div>
            </R>
          ))}
          <R s={0} d={950} fx="pop">
            <div className="flex items-center justify-center" style={{
              width: 96, height: 96, borderRadius: 30, position: "relative", zIndex: 1,
              background: falls ? "var(--brand-holo-lime)" : "var(--mod-surface2)",
              border: `2px ${falls ? "solid" : "dashed"} ${falls ? "var(--brand-holo-lime)" : "var(--mod-border)"}`,
              color: falls ? "var(--mod-ink)" : "var(--mod-text-muted)",
              transition: "background .6s var(--ease), border-color .6s var(--ease), color .6s var(--ease)",
            }}>
              {falls ? <Sparkle size={44} /> : <span className="display" style={{ fontSize: 34 }}>?</span>}
            </div>
            <div style={{ fontSize: 34, fontWeight: 700, marginTop: 26, lineHeight: 1.2, opacity: falls ? 1 : 0.35, transition: "opacity .6s var(--ease)" }}>You shape the app itself</div>
            <div className="text-muted" style={{ fontSize: 24, marginTop: 10, opacity: falls ? 1 : 0.35, transition: "opacity .6s var(--ease)" }}>you change the software</div>
            <R s={2} d={300} fx="stamp" style={{ marginTop: 18, ["--rot" as string]: "-5deg" }}><span className="sticker lime" style={{ fontSize: 22 }}>New: MOD</span></R>
          </R>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end" style={{ paddingBottom: 20 }}>
        <R s={1} fx="blur" className="display chrome" style={{ fontSize: 70, lineHeight: 1.05 }}>But you still can't change the app ITSELF.</R>
        <R s={2} fx="blur" className="display holo-text" style={{ fontSize: 70, lineHeight: 1.05, marginTop: 18, paddingBottom: 6 }}>That's the last wall. Today, it falls.</R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 3 · why now: the agentic web */
function Thesis() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow>Why now · the web just went agentic</Eyebrow></R>
      <R s={0} d={150} style={{ marginTop: 40, fontSize: 46, fontWeight: 700 }}>Today's agents…</R>
      <div className="flex gap-5" style={{ marginTop: 22 }}>
        {[["search", "look something up"], ["check", "book a table"]].map(([ic, t], i) => (
          <R key={t} s={0} d={300 + i * 150} fx="pop" className="card flex items-center gap-4" style={{ padding: "18px 28px", fontSize: 32, borderRadius: 999 }}>
            <span className="text-cyan"><Icon name={ic as "search"} size={34} /></span>{t}
          </R>
        ))}
        <R s={1} fx="pop" className="flex items-center gap-4" style={{ padding: "18px 28px", fontSize: 32, fontWeight: 700, borderRadius: 999, background: "var(--brand-spark)", color: "var(--mod-ink)" }}>
          Why stop there, when AI can CODE?
        </R>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        <R s={2} fx="blur" className="display chrome" style={{ fontSize: 112 }}>AI isn't the product.</R>
        <R s={2} d={300} fx="blur" className="display holo-text" style={{ fontSize: 112, marginTop: 8, paddingBottom: 6 }}>AI is the developer.</R>
      </div>
      <R s={2} d={600} className="flex items-end justify-between" style={{ paddingBottom: 10 }}>
        <div style={{ fontSize: 32, lineHeight: 1.4, maxWidth: 1200 }}>
          It writes you a <b>feature</b>, inside the app you already use.<br />
          <b className="text-cyan">Keenable</b> is its eyes on the web. <b className="text-lime">CREEM</b> is its wallet.
        </div>
        <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 72 }} />
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ 4 · beat 1: a feature, born in seconds */
function Heart() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "1fr 520px", gap: 90 }}>
      <div>
        <R s={0}><Eyebrow n="01">A feature, born in seconds</Eyebrow></R>
        <R s={0} d={100} fx="blur" className="display chrome" style={{ fontSize: 62, marginTop: 22, lineHeight: 1.02 }}>
          Not a sprint. Not a roadmap. <span className="holo-text">Seconds.</span>
        </R>
        <R s={0} d={250} fx="pop" className="flex" style={{ marginTop: 34 }}>
          <div className="bubble" style={{ fontSize: 38, lineHeight: 1.2 }}>
            <span className="mono text-cyan" style={{ fontSize: 17, letterSpacing: ".12em", display: "block", marginBottom: 8 }}>LEO ASKS ✨</span>
            “double-tap a message to send a heart”
          </div>
        </R>
        <R s={1} className="flex items-center gap-8" style={{ marginTop: 36 }}>
          <span className="display holo-text" style={{ fontSize: 124, lineHeight: 0.9 }}><Count s={1} to={29} /></span>
          <span className="text-muted" style={{ fontSize: 29, lineHeight: 1.35 }}>It understands interfaces: <b className="text-ink">a double-tap is a gesture, not a new screen.</b> Twenty-nine patterns like that, straight from HCI.</span>
        </R>
        <R s={2} className="card flex items-center gap-6" style={{ marginTop: 34, padding: "22px 30px" }}>
          <span className="text-lime"><Icon name="coin" size={50} /></span>
          <span style={{ fontSize: 29, lineHeight: 1.35 }}><b>CREEM</b> charges Leo before anything runs, <span className="text-lime" style={{ fontWeight: 700 }}>and refunds automatically if it fails.</span></span>
        </R>
      </div>
      <div className="relative">
        <R s={0} d={300} fx="phone" style={{ ["--ry" as string]: "16deg" }}>
          <div className="depth float" style={{ ...z(10), ["--r" as string]: "2deg" }}>
            <Phone src="heart-leo.png" alt="Leo's chat: Mia's message has a heart reaction under it" width={430} />
          </div>
        </R>
        <R s={1} d={300} fx="stamp" className="absolute" style={{ left: -70, top: 640, ["--rot" as string]: "-8deg" }}>
          <span className="sticker pink" style={{ fontSize: 30 }}><Icon name="heart" size={30} /> double-tap</span>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 5 · beat 2: the money moment */
function Inherit() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "520px 1fr", gap: 100 }}>
      <div className="relative">
        <R s={0} d={200} fx="phone" style={{ ["--ry" as string]: "-16deg" }}>
          <div className="depth float" style={{ ...z(-8), ["--r" as string]: "-2deg" }}>
            <Phone src="heart.png" alt="Mia's chat with the heart reaction working on her phone too" width={430} />
          </div>
        </R>
        <R s={0} d={500} fx="stamp" className="absolute" style={{ right: -40, top: 640, ["--rot" as string]: "8deg" }}>
          <span className="sticker lime" style={{ fontSize: 30 }}>0 AI calls</span>
        </R>
      </div>
      <div>
        <R s={0}><Eyebrow n="02">The money moment · Mia wants it too</Eyebrow></R>
        <R s={0} d={100} fx="blur" className="display chrome" style={{ fontSize: 88, marginTop: 26, lineHeight: 1 }}>No build. No AI.</R>
        <R s={0} d={300} fx="blur" className="display holo-text" style={{ fontSize: 88, marginTop: 6, lineHeight: 1, paddingBottom: 6 }}>One second.</R>
        <R s={1} style={{ fontSize: 38, marginTop: 40, lineHeight: 1.3 }}>
          She inherited Leo's feature, <b className="text-lime">and Leo just got paid.</b>
        </R>
        <R s={2} style={{ marginTop: 44 }}>
          <div className="mono text-muted" style={{ fontSize: 19, letterSpacing: ".12em" }}>WHAT MIA PAID · ONE CREEM TRANSACTION</div>
          <div className="flex overflow-hidden" style={{ marginTop: 16, height: 84, borderRadius: 20, fontSize: 26, fontWeight: 700 }}>
            <R s={2} fx="growx" d={150} className="flex items-center justify-center" style={{ width: "20%", background: "var(--brand-holo-lime)", color: "var(--mod-ink)" }}>20%</R>
            <R s={2} fx="growx" d={400} className="flex items-center justify-center" style={{ width: "10%", background: "var(--brand-holo-cyan)", color: "var(--mod-ink)" }}>10%</R>
            <R s={2} fx="growx" d={650} className="flex items-center justify-center" style={{ width: "70%", background: "var(--mod-surface2)" }}>MOD</R>
          </div>
          <div className="flex" style={{ fontSize: 30, marginTop: 18, gap: 40 }}>
            <span><b className="text-lime">Creator</b> 20%</span>
            <span><b className="text-cyan">App developer</b> 10%, for a feature they never wrote</span>
          </div>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 6 · beat 3: any app, even a game */
function Mochi() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "880px 1fr", gap: 70 }}>
      <div>
        <R s={0}><Eyebrow n="03">Any app, even a game · Mochi</Eyebrow></R>
        <div className="flex flex-col items-start gap-4" style={{ marginTop: 34 }}>
          <R s={0} d={150} fx="pop" className="bubble" style={{ fontSize: 36, lineHeight: 1.2, background: "var(--brand-holo-pink)", color: "var(--mod-ink)", boxShadow: "0 24px 60px -24px var(--brand-holo-pink)" }}>
            <span className="mono" style={{ fontSize: 16, letterSpacing: ".12em", display: "block", marginBottom: 6 }}>SAM ASKS ✨</span>
            “make Mochi a cat”
            <span className="mono" style={{ fontSize: 16, letterSpacing: ".12em", display: "block", marginTop: 8, opacity: 0.75 }}>WHAT IT IS</span>
          </R>
          <R s={1} fx="pop" className="bubble" style={{ fontSize: 36, lineHeight: 1.2, background: "var(--brand-holo-pink)", color: "var(--mod-ink)", boxShadow: "0 24px 60px -24px var(--brand-holo-pink)" }}>
            “now a pirate outfit”
            <span className="mono" style={{ fontSize: 16, letterSpacing: ".12em", display: "block", marginTop: 8, opacity: 0.75 }}>WHAT IT WEARS · FITTED TO THE NEW BODY</span>
          </R>
        </div>
        <R s={2} fx="blur" className="display chrome" style={{ fontSize: 44, lineHeight: 1.04, marginTop: 46 }}>The game never shipped this. A player asked for it.</R>
        <R s={2} d={300} className="flex items-center gap-5" style={{ marginTop: 26 }}>
          <span className="sticker spark whitespace-nowrap" style={{ fontSize: 26 }}>DLC on autopilot</span>
          <span className="text-muted" style={{ fontSize: 24, lineHeight: 1.35 }}>skins, add-ons and mini-games made by players, and <b className="text-ink">the studio earns on every one</b></span>
        </R>
      </div>
      <div className="relative" style={{ height: 820 }}>
        <R s={0} d={300} fx="phone" className="absolute" style={{ left: 0, top: 90, ["--ry" as string]: "-18deg" }}>
          <div className="depth" style={z(-6)}><Phone src="pet-home.png" alt="Mochi before: a round hamster-like pet with no outfit" width={290} /></div>
          <div className="mono text-muted text-center" style={{ fontSize: 19, marginTop: 14 }}>BEFORE</div>
        </R>
        <R s={1} fx="phone" className="absolute" style={{ left: 330, top: 0, ["--ry" as string]: "16deg" }}>
          <div className="depth float" style={{ ...z(12), ["--r" as string]: "2deg" }}><Phone src="mochi-cat-pirate.png" alt="Mochi redrawn as a cat, wearing a pirate hat, eyepatch and striped shirt" width={350} /></div>
          <div className="mono text-muted text-center" style={{ fontSize: 19, marginTop: 14 }}>A CAT · IN A PIRATE OUTFIT</div>
        </R>
        <R s={1} d={450} fx="stamp" className="absolute" style={{ left: 590, top: -24, ["--rot" as string]: "9deg" }}>
          <span className="sticker pink" style={{ fontSize: 28 }}>Arr!</span>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 7 · beat 4: "look like Instagram DMs" */
const LOOKS = [
  { name: "Instagram DMs", ask: true, cls: "look-ig", chips: ["#000000", "#3797F0 → #7644FF"] },
  { name: "WhatsApp", ask: false, cls: "look-wa", chips: ["#DCF8C6 bubbles", "#25D366 accent"] },
  { name: "Discord", ask: false, cls: "look-dc", chips: ["#313338", "#5865F2"] },
];
function Look() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="04">The wow · Keenable</Eyebrow></R>
      <div className="flex items-end justify-between" style={{ marginTop: 26, gap: 60 }}>
        <R s={0} d={150} fx="pop">
          <div className="bubble" style={{ fontSize: 44, lineHeight: 1.2 }}>
            <span className="mono text-cyan" style={{ fontSize: 18, letterSpacing: ".12em", display: "block", marginBottom: 8 }}>LEO ASKS ✨</span>
            “make the app look like Instagram DMs”
          </div>
        </R>
        <R s={1} className="text-muted" style={{ fontSize: 29, lineHeight: 1.4, maxWidth: 640, paddingBottom: 6 }}>
          <b className="text-cyan">Keenable</b> reads how Instagram is actually designed, and MOD rebuilds this app in its image.
        </R>
      </div>
      <div className="grid flex-1 items-center" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 40, marginTop: 30 }}>
        {LOOKS.map((l, i) => (
          <R key={l.name} s={i === 0 ? 1 : 2} d={i === 0 ? 300 : (i - 1) * 200} fx="pop">
            <div className={`look ${l.cls}`}>
              <div className="look-in">hey! are you coming saturday?</div>
              <div className="look-out">yes!! can't wait 🎉</div>
              <div className="look-in">bring snacks</div>
              <div className="look-out">always</div>
            </div>
            <div className="flex items-center justify-between" style={{ marginTop: 18 }}>
              <span style={{ fontSize: 30, fontWeight: 700 }}>{l.name}</span>
              {l.ask && <span className="sticker lime" style={{ fontSize: 16 }}>asked live</span>}
            </div>
            <div className="flex flex-wrap gap-2" style={{ marginTop: 10 }}>
              {l.chips.map((c) => <span key={c} className="mono text-muted" style={{ fontSize: 18, padding: "6px 12px", borderRadius: 999, border: "1.5px solid var(--mod-border)" }}>{c}</span>)}
            </div>
          </R>
        ))}
      </div>
      <R s={2} d={500} className="flex items-center justify-between" style={{ marginTop: 10 }}>
        <span className="display chrome" style={{ fontSize: 44 }}>Nobody coded an Instagram theme.</span>
        <span className="text-muted" style={{ fontSize: 24, textAlign: "right" }}>Same engine, different research.<br /><span style={{ fontSize: 18 }}>Palettes as researched; swatches drawn here.</span></span>
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ 8 · why this is huge */
const STATS = [
  { big: <><Count s={0} to={167} prefix="$" />B</>, label: "spent in apps last year", src: "Sensor Tower, 2025" },
  { big: <>~<Count s={0} to={190} prefix="$" />B</>, label: "games alone, with 1.6B paying players", src: "Newzoo, 2025" },
  { big: <><Count s={0} to={1} prefix="$" />B+</>, label: "a year to Roblox creators, and that's ONE app", src: "Roblox filings" },
];
function Why() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="05">Why this is huge</Eyebrow></R>
      <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 40, marginTop: 40 }}>
        {STATS.map((st, i) => (
          <R key={i} s={0} d={150 + i * 180} fx="pop" className="card" style={{ padding: "34px 34px 28px" }}>
            <div className="display holo-text" style={{ fontSize: 104, lineHeight: 1, textTransform: "none" }}>{st.big}</div>
            <div style={{ fontSize: 28, lineHeight: 1.3, marginTop: 16 }}>{st.label}</div>
            <div className="mono text-muted" style={{ fontSize: 16, letterSpacing: ".1em", marginTop: 14, textTransform: "uppercase" }}>{st.src}</div>
          </R>
        ))}
      </div>
      <R s={1} style={{ marginTop: 50 }}>
        <div style={{ fontSize: 32, fontWeight: 700 }}>MOD is that creator economy for every app.</div>
        <div className="display chrome" style={{ fontSize: 66, lineHeight: 1.04, marginTop: 16 }}>Software isn't shipped once anymore. <span className="holo-text">It's grown.</span></div>
      </R>
      <R s={2} className="flex items-end justify-between" style={{ marginTop: 34, gap: 40 }}>
        <div style={{ fontSize: 30, lineHeight: 1.35 }}>
          <span className="text-muted">Plugin stores need a human to write every plugin.</span><br />
          <b>Nobody lets you change the apps you already use. <span className="text-spark">Until now.</span></b>
        </div>
        <div className="flex items-center gap-3 text-lime" style={{ fontSize: 26, fontWeight: 700, whiteSpace: "nowrap", paddingBottom: 4 }}>
          <Sparkle size={26} className="twinkle" /> The more people use MOD, the less AI it needs.
        </div>
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ 9 · finale: it's on YOUR phone */
const TRY = [
  { who: "Leo", app: "Messages", url: `${LIVE}/purr?as=leo&qr=1`, tone: "var(--brand-holo-cyan)", you: false },
  { who: "Mia", app: "Messages · you", url: `${LIVE}/purr?as=mia&qr=1`, tone: "var(--brand-holo-pink)", you: true },
  { who: "Sam", app: "Mochi", url: `${LIVE}/pet?as=sam&qr=1`, tone: "var(--brand-holo-lime)", you: false },
];
function Finale() {
  return (
    <div className="flex h-full flex-col">
      <R s={0} fx="blur"><div className="display chrome whitespace-nowrap" style={{ fontSize: 64 }}>You've watched it. Now it's yours.</div></R>
      <div className="flex flex-1 items-center justify-between" style={{ gap: 40 }}>
        <R s={0} d={200} style={{ maxWidth: 470 }}>
          <div className="display" style={{ fontSize: 50, lineHeight: 1.05, letterSpacing: 0 }}>Scan this.<br /><span className="text-pink">You're Mia.</span></div>
          <div className="text-muted" style={{ fontSize: 25, lineHeight: 1.45, marginTop: 20 }}>
            Full screen, on your own phone. Ask it for anything. Run out of credits, and CREEM checkout opens right inside the app.
          </div>
          <div className="mono text-muted whitespace-nowrap" style={{ fontSize: 15, marginTop: 20, letterSpacing: ".06em" }}>KEENABLE × CREEM · TEST MODE</div>
        </R>
        <div className="flex items-end" style={{ gap: 30 }}>
          {TRY.map((t, i) => (
            <R key={t.who} s={0} fx="pop" d={300 + i * 150} className="relative text-center">
              <div className="depth" style={z(6 + i * 4)}>
                <div style={{ padding: t.you ? 12 : 8, borderRadius: 30, background: t.tone }}><QR text={t.url} size={t.you ? 360 : 290} /></div>
              </div>
              <div className="display" style={{ fontSize: t.you ? 36 : 28, marginTop: 16, letterSpacing: 0 }}>{t.who}</div>
              <div className="mono text-muted" style={{ fontSize: 17, marginTop: 6, letterSpacing: ".1em", textTransform: "uppercase" }}>{t.app}</div>
              {t.you && (
                <R s={0} d={900} fx="stamp" className="absolute" style={{ right: -26, top: -26, ["--rot" as string]: "10deg" }}>
                  <span className="sticker pink" style={{ fontSize: 24 }}>You!</span>
                </R>
              )}
            </R>
          ))}
        </div>
      </div>
      <R s={1} fx="blur" className="flex items-end justify-between">
        <div>
          <div className="display chrome" style={{ fontSize: 44, lineHeight: 1.05 }}>The App Store let you choose your apps.</div>
          <div className="display holo-text" style={{ fontSize: 44, lineHeight: 1.05, marginTop: 6, paddingBottom: 6 }}>MOD lets you shape them.</div>
        </div>
        <div className="text-right">
          <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 58, marginLeft: "auto" }} />
          <div className="mono text-muted" style={{ fontSize: 17, marginTop: 10, letterSpacing: ".08em" }}>INVENT ONCE. INHERIT EVERYWHERE.</div>
        </div>
      </R>
    </div>
  );
}

/* ================================================================== appendix (Q&A) */
/* ------------------------------------------------------------------ appendix · how it works */
const STAGES = [
  { icon: "brain", tone: "indigo", name: "Planner", tag: "educated in UI/HCI", items: ["29 interaction archetypes", "component library + HCI principles", "the app's own anatomy"], out: "theme · setting · content · refine · new module" },
  { icon: "search", tone: "cyan", name: "Keenable", tag: "researches what it needs", items: ["sources + live public endpoints", "art with licences verified", "design guidelines (Material, WCAG)"], out: "grounded, with sources recorded" },
  { icon: "shield", tone: "pink", name: "Sandbox", tag: "generates + checks it live", items: ["opaque-origin iframe, no network", "every bridge call checked against a manifest", "live render check with real data"], out: "generated code never touches the app" },
  { icon: "coin", tone: "lime", name: "CREEM", tag: "credits, fair by rule", items: ["debited before the build", "fails verification → automatic refund", "prices set by rule, never by the LLM"], out: "pay to invent, pay less to inherit" },
] as const;
function How() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="A1">How it works</Eyebrow></R>
      <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 72, marginTop: 22 }}>Plan. Research. Build. Pay.</h2></R>
      <div className="relative flex-1" style={{ marginTop: 60 }}>
        <svg className="absolute" style={{ left: 0, top: 52, width: "100%", height: 10, overflow: "visible" }} viewBox="0 0 1660 10" preserveAspectRatio="none" aria-hidden>
          {[0, 1, 2].map((i) => <Line key={i} i={i} />)}
        </svg>
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 34 }}>
          {STAGES.map((st, i) => (
            <R key={st.name} s={i} fx="pop" d={i === 0 ? 250 : 120}>
              <div className={`mx-auto flex items-center justify-center text-${st.tone}`} style={{ width: 112, height: 112, borderRadius: 32, background: "var(--mod-surface2)", border: "2px solid currentColor", position: "relative", zIndex: 1 }}>
                <Icon name={st.icon} size={56} />
              </div>
              <div className="card" style={{ marginTop: 28, padding: "30px 30px 28px", height: 470, display: "flex", flexDirection: "column" }}>
                <div className="display" style={{ fontSize: 40, letterSpacing: 0 }}>{st.name}</div>
                <div className={`mono text-${st.tone}`} style={{ fontSize: 18, letterSpacing: ".1em", textTransform: "uppercase", marginTop: 8 }}>{st.tag}</div>
                <ul style={{ marginTop: 22, fontSize: 25, lineHeight: 1.35 }} className="flex flex-col gap-3">
                  {st.items.map((t) => <li key={t} className="flex gap-3"><span className={`text-${st.tone}`} style={{ marginTop: 4 }}><Icon name="check" size={24} /></span>{t}</li>)}
                </ul>
                <div className="text-muted" style={{ fontSize: 21, marginTop: "auto", borderTop: "1.5px solid var(--mod-border)", paddingTop: 16 }}>→ {st.out}</div>
              </div>
            </R>
          ))}
        </div>
      </div>
    </div>
  );
}
function Line({ i }: { i: number }) {
  const step = useStep();
  const x0 = 1660 / 8 + (1660 / 4) * i + 70, x1 = x0 + 1660 / 4 - 140;
  return <path d={`M${x0} 5H${x1}`} pathLength={1} className={`fx fx-draw ${step >= i + 1 ? "in" : ""}`} stroke="var(--brand-holo-cyan)" strokeWidth={4} strokeDasharray="1" fill="none" style={{ ["--d" as string]: "0ms" }} />;
}

/* ------------------------------------------------------------------ 6 · marketplace + economics */
function Market() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "790px 1fr", gap: 70 }}>
      <div>
        <R s={0}><Eyebrow n="A2">Marketplace</Eyebrow></R>
        <R s={0} d={150} fx="phone" style={{ marginTop: 30, ["--ry" as string]: "-14deg" }}>
          <div className="depth" style={z(-6)}>
            <div className="browser">
              <div className="bar"><i /><i /><i /><span className="mono text-muted" style={{ fontSize: 16, marginLeft: 14 }}>modengine-production.up.railway.app/market</span></div>
              <img src={shot("market.png")} alt="The live MOD Marketplace: published mods with creator, app, inherit price, downloads and creator earnings" draggable={false} />
            </div>
          </div>
        </R>
        <R s={0} d={400} fx="fade" className="text-muted" style={{ fontSize: 22, marginTop: 20 }}>Every published mod: creator, app, placement, inherit price, downloads, earnings.</R>
      </div>
      <div>
        <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 58 }}>Inherit for about a quarter.</h2></R>

        <R s={1} style={{ marginTop: 44 }}>
          <div className="mono text-muted" style={{ fontSize: 18, letterSpacing: ".12em" }}>SPEAKING PRACTICE · LIVE DEMO PRICES</div>
          <Bar s={1} label="Invent" value={110} max={110} tone="var(--mod-accent)" />
          <Bar s={1} label="Inherit" value={30} max={110} tone="var(--brand-spark)" note="0 AI calls" />
        </R>

        <R s={2} style={{ marginTop: 40 }}>
          <div className="mono text-muted" style={{ fontSize: 18, letterSpacing: ".12em" }}>EVERY INHERIT · ONE BALANCED CREEM TRANSACTION</div>
          <div className="flex overflow-hidden" style={{ marginTop: 14, height: 74, borderRadius: 18, fontSize: 24, fontWeight: 700 }}>
            <R s={2} fx="growx" d={150} className="flex items-center justify-center" style={{ width: "20%", background: "var(--brand-holo-lime)", color: "var(--mod-ink)" }}>20%</R>
            <R s={2} fx="growx" d={400} className="flex items-center justify-center" style={{ width: "10%", background: "var(--brand-holo-cyan)", color: "var(--mod-ink)" }}>10%</R>
            <R s={2} fx="growx" d={650} className="flex items-center justify-center" style={{ width: "70%", background: "var(--mod-surface2)" }}>MOD</R>
          </div>
          <div className="flex" style={{ fontSize: 24, marginTop: 12, gap: 34 }}>
            <span><b className="text-lime">Creator</b> earns 20%</span>
            <span><b className="text-cyan">App developer</b> earns 10%</span>
          </div>
        </R>

        <R s={3} className="flex items-center gap-5" style={{ marginTop: 40 }}>
          <span className="sticker spark whitespace-nowrap" style={{ fontSize: 22 }}>€10 → 1,000 cr</span>
          <span className="sticker spark whitespace-nowrap" style={{ fontSize: 22 }}>€25 → 3,000 cr</span>
          <span className="text-muted" style={{ fontSize: 21, lineHeight: 1.35 }}>CREEM checkout<br />(test mode)</span>
        </R>
      </div>
    </div>
  );
}
function Bar({ s, label, value, max, tone, note }: { s: number; label: string; value: number; max: number; tone: string; note?: string }) {
  return (
    <div className="flex items-center gap-5" style={{ marginTop: 16 }}>
      <span style={{ width: 120, fontSize: 28, fontWeight: 700 }}>{label}</span>
      <div className="flex-1" style={{ height: 56 }}>
        <R s={s} fx="growx" d={label === "Inherit" ? 300 : 0} className="flex h-full items-center" style={{ width: `${(value / max) * 100}%`, background: tone, borderRadius: 14, paddingLeft: 20, minWidth: 180 }}>
          <span className="display whitespace-nowrap" style={{ fontSize: 30, letterSpacing: 0, color: "var(--mod-text)" }}><Count s={s} to={value} /> cr</span>
        </R>
      </div>
      <span className="text-lime mono" style={{ width: 150, fontSize: 20 }}>{note}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ 7 · SDK */
const CODE = `export const card: HostCard = {
  hostId: "purr",
  name: "Messages",
  anatomy: "One chat screen. Header with
    icon buttons; composer at the bottom;
    a tray can slide up above it…",
  slots: ["header.actions", "composer.tray",
    "screen", "settings.section",
    "theme.tokens", …],
  settings: [{ id: "messages.doubleTapReaction" }],
  dataContracts: ["messages.v1"],
  actions: [{ id: "chat.send" }],
};

<ModProvider actor card={card} data={data}>
  <App />
</ModProvider>`;
function Sdk() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "880px 1fr", gap: 90 }}>
      <R s={0} d={150} fx="phone" style={{ ["--ry" as string]: "-12deg" }}>
        <div className="card holo-border depth" style={{ ...z(-6), padding: "34px 40px", borderRadius: 30 }}>
          <div className="mono text-muted" style={{ fontSize: 17, letterSpacing: ".12em", marginBottom: 18 }}>apps/hosts/src/purr/host.ts · simplified</div>
          <pre className="mono" style={{ fontSize: 25, lineHeight: 1.45, margin: 0, whiteSpace: "pre-wrap", color: "var(--mod-text)" }}>{CODE}</pre>
        </div>
      </R>
      <div>
        <R s={0}><Eyebrow n="A3">SDK</Eyebrow></R>
        <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 72, marginTop: 26 }}>Any app joins with one host card.</h2></R>
        <ul className="flex flex-col gap-5" style={{ marginTop: 40, fontSize: 32 }}>
          {[["Slots", "where a mod may live"], ["Anatomy", "how the app looks, so mods fit in"], ["Data + actions", "what a mod may read and do, nothing else"]].map(([a, b], i) => (
            <R key={a} as="li" s={1} d={i * 140} className="flex items-baseline gap-4">
              <span className="text-cyan"><Icon name="check" size={30} /></span><span><b>{a}:</b> <span className="text-muted">{b}</span></span>
            </R>
          ))}
        </ul>
        <R s={2} fx="pop" className="card" style={{ marginTop: 44, padding: "26px 32px", fontSize: 30, lineHeight: 1.4 }}>
          <span className="sticker lime" style={{ fontSize: 18, marginBottom: 12 }}>No engine change</span><br />
          A made-up app, “Tunes”, was resolved correctly from its card alone.
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 8 · live today */
const LIVE_ITEMS = [
  ["Dark mode", "invent, then inherit with 0 AI calls"],
  ["Cat stickers", "real sticker messages + a gift seat"],
  ["Speaking practice", "invent 110 cr → inherit 30 cr"],
  ["Miami live bus card", "Keenable-found realtime feed"],
  ["Double tap to heart", "planner picks an app setting"],
  ["Background menu", "generated, saved per person"],
  ["Refine", "“make it bigger” edits your mod"],
  ["CREEM", "debit, auto refund, 20 / 10 split, top-up checkout"],
  ["Marketplace", "every published mod at /market"],
  ["Mochi outfits", "SVG clothes drawn from one sentence"],
  ["Mini-game tabs", "pay coins through pet.reward"],
  ["Phone mode", "scan a QR, add to home screen"],
];
function Live() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="A4">What's live</Eyebrow></R>
      <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 66, marginTop: 22 }}>Everything you saw runs live.<br /><span className="holo-text">Verified end to end today.</span></h2></R>
      <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginTop: 40 }}>
        {LIVE_ITEMS.map(([a, b], i) => (
          <R key={a} s={0} d={300 + i * 55} fx="pop" className="card flex items-start gap-4" style={{ padding: "22px 22px" }}>
            <span className="flex shrink-0 items-center justify-center" style={{ width: 44, height: 44, borderRadius: 14, background: "var(--brand-holo-lime)", color: "var(--mod-ink)" }}><Icon name="check" size={28} /></span>
            <div><div style={{ fontSize: 27, fontWeight: 700 }}>{a}</div><div className="text-muted" style={{ fontSize: 21, marginTop: 4, lineHeight: 1.3 }}>{b}</div></div>
          </R>
        ))}
      </div>
      <R s={1} className="flex items-center gap-6" style={{ marginTop: 34 }}>
        <span className="card holo-border mono" style={{ fontSize: 30, padding: "18px 30px", borderRadius: 999 }}>modengine-production.up.railway.app<span className="text-cyan">/demo</span></span>
        <span className="text-muted" style={{ fontSize: 22, lineHeight: 1.4 }}>Credits are CREEM test mode.<br />Prices come from fixed rules, never from the LLM.</span>
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ close: three phones to scan */
export const SLIDES: Slide[] = [
  { id: "appstore", title: "2007", steps: 3, render: AppStore, sky: { g1: [18, 12], g2: [88, 22], g3: [60, 100], floor: 0.6 },
    notes: "In 2007, the iPhone launched with NO App Store. Steve Jobs said you didn't NEED one. (step) A year later, there was one. (step) It became a TRILLION-dollar economy. [beat]" },
  { id: "eras", title: "The last wall", steps: 3, render: Eras, sky: { g1: [70, 20], g2: [15, 60], g3: [50, 110], floor: 0.4 },
    notes: "Every era of software moved power one step closer to YOU. Box → it updated itself → you picked apps from a store. (step) But one thing never changed: you still can't change the app ITSELF. (step) That's the last wall. Today, it falls." },
  { id: "thesis", title: "AI is the developer", steps: 3, render: Thesis, sky: { g1: [40, 10], g2: [85, 40], g3: [10, 90], floor: 0.5 },
    notes: "Why now? The web just went AGENTIC. But today's agents book a table, or LOOK something up. (step) Why stop there, when we ALL know how well AI can CODE? (step) In MOD, AI isn't the PRODUCT. AI is the DEVELOPER. It writes you a FEATURE, inside the app you already use. Keenable is its EYES on the web. CREEM is its WALLET. (0:00–0:35)" },
  { id: "heart", title: "A feature, born in seconds", steps: 3, render: Heart, sky: { g1: [30, 30], g2: [75, 10], g3: [85, 90], floor: 0.25 },
    notes: "[Console, Leo's phone, tap ✨.] Leo types: double-tap a message to send a heart. [Build.] It UNDERSTANDS interfaces: a double-tap is a GESTURE, not a new screen. Twenty-nine patterns like that, straight from HCI. CREEM charges Leo BEFORE anything runs, and refunds AUTOMATICALLY if it fails. [Heart pops on both phones.] Not a sprint. Not a roadmap. SECONDS. (0:35–0:55)" },
  { id: "inherit", title: "The money moment", steps: 3, render: Inherit, sky: { g1: [70, 30], g2: [20, 10], g3: [40, 100], floor: 0.3 },
    notes: "Mia wants it too. [Mia types the same; the sheet says Get it.] No build. No AI. ONE second. She inherited Leo's feature, and Leo just got PAID. Twenty percent to the creator. Ten percent to the app's developer, for a feature they NEVER wrote. ONE CREEM transaction. (0:55–1:15)" },
  { id: "mochi", title: "Any app, even a game", steps: 3, render: Mochi, sky: { g1: [75, 25], g2: [20, 15], g3: [45, 105], floor: 0.3 },
    notes: "[Sam's phone, Mochi.] Same engine, a TOTALLY different app. 'Make Mochi a cat.' It changed what the pet IS. (step) 'Now a pirate outfit.' And that's what it WEARS. (step) The game NEVER shipped this. A PLAYER asked for it. For every small studio, that's DLC on AUTOPILOT, and the studio earns on EVERY one. (1:15–1:45)" },
  { id: "look", title: "Look like Instagram", steps: 3, render: Look, sky: { g1: [50, 0], g2: [10, 40], g3: [90, 60], floor: 0.2 },
    notes: "[Back to Leo.] One more: make the app look like Instagram DMs. Keenable goes and READS how Instagram is actually designed… and rebuilds this app in its image. NOBODY coded an Instagram theme. Say WhatsApp, say Discord: same engine, different research. (1:45–2:05)" },
  { id: "why", title: "Why this is huge", steps: 3, render: Why, sky: { g1: [10, 20], g2: [60, 0], g3: [95, 80], floor: 0.35 },
    notes: "$167 BILLION spent in apps last year. Games alone, close to $190 BILLION. Roblox pays its creators over a BILLION a year, and that's ONE app. (step) MOD is that creator economy for EVERY app. Software isn't shipped once anymore. It's GROWN, by the people who use it. (step) Plugin stores need a HUMAN to write every plugin. NOBODY lets you change the apps you ALREADY use, verified, with everyone paid. Until now. And the more people use MOD, the LESS AI it needs. (2:05–2:35)" },
  { id: "finale", title: "It's on your phone", steps: 2, render: Finale, sky: { g1: [20, 15], g2: [80, 30], g3: [50, 100], floor: 0.7 },
    notes: "You've watched it. Now it's YOURS. Scan this. You're Mia. [Leo sends 'hi Mia 👋'; double-taps a reply ❤️.] Ask it for ANYTHING. (step) The App Store let you CHOOSE your apps. MOD lets you SHAPE them. Invent ONCE. Inherit EVERYWHERE. This is MOD. (2:35–3:00)" },
  // Appendix for Q&A
  { id: "how", title: "Appendix · How it works", steps: 4, render: How, sky: { g1: [10, 20], g2: [60, 0], g3: [95, 80], floor: 0.35 },
    notes: "Q&A: planner (29 archetypes, component library, app anatomy) → Keenable research → sandboxed generation with live checks → CREEM debit / automatic refund." },
  { id: "market", title: "Appendix · Marketplace", steps: 4, render: Market, sky: { g1: [70, 30], g2: [20, 10], g3: [40, 100], floor: 0.3 },
    notes: "Q&A: /market lists every mod. Inherit ≈ a quarter of invent (110 → 30). 20% creator, 10% app developer. Credit packs via CREEM checkout, test mode." },
  { id: "sdk", title: "Appendix · SDK", steps: 3, render: Sdk, sky: { g1: [25, 60], g2: [85, 15], g3: [60, 110], floor: 0.3 },
    notes: "Q&A: any app joins with one host card (anatomy, slots, data, actions). Mochi was added with zero engine changes beyond one generic field." },
  { id: "live", title: "Appendix · What's live", steps: 2, render: Live, sky: { g1: [50, 20], g2: [90, 70], g3: [10, 90], floor: 0.45 },
    notes: "Q&A: everything verified live today. Test-mode credits; prices by rule." },
];
