/// <reference types="vite/client" />
// The pitch follows docs/PITCH.md: 7 slides (~3 minutes) + a Q&A appendix. Every claim matches README.md / AGENTS.md / docs/brand (test-mode credits, estimates labelled).
import type { CSSProperties } from "react";
import { Count, R, useStep, type Slide } from "./deck";
import { Eyebrow, Icon, Phone, QR, Sparkle, shot } from "./bits";

const LIVE = "https://modengine-production.up.railway.app";
const z = (n: number) => ({ ["--z" as string]: n }) as CSSProperties;

/* ------------------------------------------------------------------ 1 · hook */
const REQUESTS = [
  "a dark mode",
  "double-tap to send a heart",
  "cat stickers",
  "when's the next bus?",
  "make Mochi a cat",
  "make it look like Instagram DMs",
  "make it bigger",
];
function Hook() {
  const row = [...REQUESTS, ...REQUESTS];
  return (
    <div className="relative h-full">
      <R s={0} fx="fade"><Eyebrow>NS27 Arctic Express · Keenable × CREEM track</Eyebrow></R>
      <h1 className="display" style={{ fontSize: 128, marginTop: 50 }}>
        <R s={0} d={120} fx="blur" as="span" className="chrome block">Every app is</R>
        <R s={0} d={260} fx="blur" as="span" className="chrome block">missing one thing.</R>
      </h1>
      <R s={1} fx="fade" className="absolute overflow-hidden" style={{ left: -130, right: -130, top: 400, maskImage: "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)" }}>
        <div className="marquee flex w-max gap-6">
          {row.map((r, i) => (
            <span key={i} className="card flex items-center gap-3 whitespace-nowrap" style={{ padding: "16px 28px", fontSize: 28, borderRadius: 999 }}>
              <Sparkle size={20} className="text-lime" /> “{r}”
            </span>
          ))}
        </div>
      </R>
      <R s={1} d={250} className="text-muted" style={{ position: "absolute", top: 515, fontSize: 34, lineHeight: 1.35, maxWidth: 1300 }}>
        You can't build it. The developers have ten thousand requests ahead of yours. <span className="text-spark" style={{ fontWeight: 700 }}>So you wait. Forever.</span>
      </R>
      <div className="absolute flex items-end justify-between" style={{ left: 0, right: 0, bottom: 10 }}>
        <R s={2} fx="blur" className="display holo-text" style={{ fontSize: 80, lineHeight: 1.05, textTransform: "none", letterSpacing: "-0.01em", maxWidth: 1250, paddingBottom: 8 }}>
          What if you could just ask the app?
        </R>
        <R s={2} fx="pop" d={350}>
          <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 84 }} />
          <div className="mono text-muted" style={{ fontSize: 16, letterSpacing: ".12em", marginTop: 10 }}>MODULES ON DEMAND</div>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2 · beat 1: a tiny feature, built live */
function Heart() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "1fr 520px", gap: 90 }}>
      <div>
        <R s={0}><Eyebrow n="01">A tiny feature, built live</Eyebrow></R>
        <R s={0} d={150} fx="pop" className="flex" style={{ marginTop: 36 }}>
          <div className="bubble" style={{ fontSize: 42, lineHeight: 1.2 }}>
            <span className="mono text-cyan" style={{ fontSize: 18, letterSpacing: ".12em", display: "block", marginBottom: 8 }}>LEO ASKS ✨</span>
            “double-tap a message to send a heart”
          </div>
        </R>
        <R s={1} style={{ marginTop: 48 }}>
          <h2 className="display chrome" style={{ fontSize: 60 }}>MOD understands interfaces.</h2>
          <div className="flex items-center gap-8" style={{ marginTop: 22 }}>
            <span className="display holo-text" style={{ fontSize: 132, lineHeight: 0.9 }}><Count s={1} to={29} /></span>
            <span className="text-muted" style={{ fontSize: 30, lineHeight: 1.35 }}>interaction patterns from HCI practice. It knows a double-tap is <b className="text-ink">a gesture on a message</b>, not a new screen.</span>
          </div>
        </R>
        <R s={2} className="card flex items-center gap-6" style={{ marginTop: 40, padding: "24px 30px" }}>
          <span className="text-lime"><Icon name="coin" size={52} /></span>
          <span style={{ fontSize: 30, lineHeight: 1.35 }}><b>CREEM</b> charged Leo 40 credits up front, <span className="text-lime" style={{ fontWeight: 700 }}>and refunds him automatically if anything fails.</span></span>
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

/* ------------------------------------------------------------------ 3 · beat 2: the economics click */
function Inherit() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "520px 1fr", gap: 100 }}>
      <div className="relative">
        <R s={0} d={200} fx="phone" style={{ ["--ry" as string]: "-16deg" }}>
          <div className="depth float" style={{ ...z(-8), ["--r" as string]: "-2deg" }}>
            <Phone src="heart.png" alt="Mia's chat with the heart reaction working on her phone too" width={430} />
          </div>
        </R>
        <R s={1} d={200} fx="stamp" className="absolute" style={{ right: -40, top: 640, ["--rot" as string]: "8deg" }}>
          <span className="sticker lime" style={{ fontSize: 30 }}>0 AI calls</span>
        </R>
      </div>
      <div>
        <R s={0}><Eyebrow n="02">The economics click</Eyebrow></R>
        <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 84, marginTop: 26 }}>Now Mia wants it too.</h2></R>
        <R s={1} className="flex items-end gap-8" style={{ marginTop: 40 }}>
          <span className="display holo-text" style={{ fontSize: 170, lineHeight: 0.85, textTransform: "none" }}>~<Count s={1} to={1} dur={600} /> s</span>
          <span style={{ fontSize: 36, lineHeight: 1.3, paddingBottom: 12 }}><b>No AI.</b> She inherited it.</span>
        </R>
        <R s={2} style={{ marginTop: 50 }}>
          <div className="mono text-muted" style={{ fontSize: 19, letterSpacing: ".12em" }}>WHAT MIA PAID · ONE CREEM TRANSACTION</div>
          <div className="flex overflow-hidden" style={{ marginTop: 16, height: 84, borderRadius: 20, fontSize: 26, fontWeight: 700 }}>
            <R s={2} fx="growx" d={150} className="flex items-center justify-center" style={{ width: "20%", background: "var(--brand-holo-lime)", color: "var(--mod-ink)" }}>20%</R>
            <R s={2} fx="growx" d={400} className="flex items-center justify-center" style={{ width: "10%", background: "var(--brand-holo-cyan)", color: "var(--mod-ink)" }}>10%</R>
            <R s={2} fx="growx" d={650} className="flex items-center justify-center" style={{ width: "70%", background: "var(--mod-surface2)" }}>MOD</R>
          </div>
          <div className="flex" style={{ fontSize: 30, marginTop: 18, gap: 40 }}>
            <span><b className="text-lime">Leo</b> just earned 20%</span>
            <span><b className="text-cyan">The app developer</b> earned 10%</span>
          </div>
          <div className="text-muted" style={{ fontSize: 25, marginTop: 12 }}>…for a feature they never wrote.</div>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 4 · beat 3: same engine, a totally different app */
function Mochi() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "880px 1fr", gap: 70 }}>
      <div>
        <R s={0}><Eyebrow n="03">Same engine, a different app · Mochi</Eyebrow></R>
        <R s={0} d={150} fx="pop" className="flex" style={{ marginTop: 36 }}>
          <div className="bubble" style={{ fontSize: 40, lineHeight: 1.2, background: "var(--brand-holo-pink)", color: "var(--mod-ink)", boxShadow: "0 24px 60px -24px var(--brand-holo-pink)" }}>
            <span className="mono" style={{ fontSize: 17, letterSpacing: ".12em", display: "block", marginBottom: 8 }}>SAM ASKS ✨</span>
            “make Mochi a cat… in a pirate outfit”
          </div>
        </R>
        <R s={1} style={{ marginTop: 44 }}>
          <div style={{ fontSize: 34, lineHeight: 1.35, fontWeight: 700 }}>MOD knows the pet's anatomy.</div>
          <div className="flex gap-4" style={{ marginTop: 18 }}>
            <span className="card" style={{ padding: "16px 24px", fontSize: 24 }}><span className="mono text-cyan" style={{ fontSize: 18 }}>WHAT IT IS</span><br />redraws the pet itself</span>
            <span className="card" style={{ padding: "16px 24px", fontSize: 24 }}><span className="mono text-pink" style={{ fontSize: 18 }}>WHAT IT WEARS</span><br />clothes that fit on top</span>
          </div>
        </R>
        <R s={2} style={{ marginTop: 44 }}>
          <div className="display chrome" style={{ fontSize: 46, lineHeight: 1.05 }}>The game never shipped this. A player asked for it.</div>
          <div className="flex items-center gap-5" style={{ marginTop: 24 }}>
            <span className="sticker spark whitespace-nowrap" style={{ fontSize: 26 }}>DLC on autopilot</span>
            <span className="text-muted" style={{ fontSize: 24, lineHeight: 1.35 }}>skins, add-ons and mini-games made by players, for small studios that earn on every one</span>
          </div>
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

/* ------------------------------------------------------------------ 5 · beat 4: "look like Instagram DMs" */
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
          <b className="text-cyan">Keenable</b> reads the reference's real design pages, then MOD maps its colours and gradient onto this app.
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
        <span className="text-muted" style={{ fontSize: 24 }}>Same code, any reference. Palettes as researched; swatches drawn here.</span>
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ 6 · why it matters: market + novelty */
const STATS = [
  { big: <><Count s={0} to={167} prefix="$" />B</>, label: "spent on in-app purchases in 2025", src: "Sensor Tower" },
  { big: <>~<Count s={0} to={190} prefix="$" />B</>, label: "games alone, with 1.6B paying players", src: "Newzoo" },
  { big: <><Count s={0} to={1} prefix="$" />B+</>, label: "a year to Roblox creators… but only inside Roblox", src: "Roblox filings" },
];
function Why() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="05">Why it matters</Eyebrow></R>
      <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 40, marginTop: 40 }}>
        {STATS.map((st, i) => (
          <R key={i} s={0} d={150 + i * 180} fx="pop" className="card" style={{ padding: "34px 34px 28px" }}>
            <div className="display holo-text" style={{ fontSize: 104, lineHeight: 1, textTransform: "none" }}>{st.big}</div>
            <div style={{ fontSize: 28, lineHeight: 1.3, marginTop: 16 }}>{st.label}</div>
            <div className="mono text-muted" style={{ fontSize: 16, letterSpacing: ".1em", marginTop: 14, textTransform: "uppercase" }}>{st.src}</div>
          </R>
        ))}
      </div>
      <R s={1} fx="blur" style={{ marginTop: 56 }}>
        <div className="display chrome" style={{ fontSize: 60, lineHeight: 1.05 }}>A creator economy for every app, where features are made on demand.</div>
        <div className="text-muted" style={{ fontSize: 27, marginTop: 20, lineHeight: 1.4 }}>
          App builders make new apps. Plugin stores need humans to write every plugin. <b className="text-ink">Nobody lets you add verified features to the apps you already use, with everyone paid.</b>
        </div>
      </R>
      <R s={2} className="flex items-center gap-5" style={{ marginTop: 34 }}>
        <Sparkle size={34} className="text-lime twinkle" />
        <span className="display holo-text" style={{ fontSize: 44, textTransform: "none", letterSpacing: "-0.01em" }}>The more people use MOD, the less AI it needs.</span>
      </R>
    </div>
  );
}

/* ------------------------------------------------------------------ 7 · finale: it's on YOUR phone */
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
          <div className="display" style={{ fontSize: 50, lineHeight: 1.05, letterSpacing: 0 }}>Scan this:<br /><span className="text-pink">you're Mia.</span></div>
          <div className="text-muted" style={{ fontSize: 25, lineHeight: 1.45, marginTop: 20 }}>
            Full screen, on your own phone. Ask it for anything. Run out of credits, and CREEM checkout opens right inside the app.
          </div>
          <div className="mono text-muted whitespace-nowrap" style={{ fontSize: 15, marginTop: 20, letterSpacing: ".06em" }}>KEENABLE × CREEM · TEST MODE</div>
        </R>
        <div className="flex items-end" style={{ gap: 30 }}>
          {TRY.map((t, i) => (
            <R key={t.who} s={0} fx="pop" d={300 + i * 150} className="relative text-center">
              <div className="depth" style={z(6 + i * 4)}>
                <div style={{ padding: t.you ? 12 : 8, borderRadius: 30, background: t.tone }}><QR text={t.url} size={t.you ? 380 : 300} /></div>
              </div>
              <div className="display" style={{ fontSize: t.you ? 36 : 28, marginTop: 18, letterSpacing: 0 }}>{t.who}</div>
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
      <R s={1} fx="blur" className="flex items-center justify-between">
        <span className="display holo-text" style={{ fontSize: 62, paddingBottom: 6 }}>Every app, infinitely moddable.</span>
        <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 64 }} />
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
  { id: "hook", title: "The problem", steps: 3, render: Hook, sky: { g1: [18, 12], g2: [88, 22], g3: [60, 100], floor: 0.6 },
    notes: "Think of an app you use every day. There's one thing you wish it did. You can't build it; the developers have ten thousand requests ahead of yours. So you wait. Forever. (step) We asked a simple question: what if you could just ask the app? 0:00–0:20" },
  { id: "heart", title: "A tiny feature, built live", steps: 3, render: Heart, sky: { g1: [30, 30], g2: [75, 10], g3: [85, 90], floor: 0.25 },
    notes: "[Console, Leo's phone.] Leo types: double-tap a message to send a heart. MOD understands interfaces: it knows a double-tap is a gesture on a message, not a new screen. 29 interaction patterns from HCI. CREEM charged Leo 40 credits up front and refunds automatically if anything fails. [Leo double-taps; heart lands on Mia.] 0:20–0:55" },
  { id: "inherit", title: "The economics click", steps: 3, render: Inherit, sky: { g1: [70, 30], g2: [20, 10], g3: [40, 100], floor: 0.3 },
    notes: "Now Mia wants the same thing. [Mia asks → instant.] One second. No AI. She inherited it, and Leo just earned 20% of what she paid. The app's developer earned 10%, for a feature they never wrote. One CREEM transaction. 0:55–1:15" },
  { id: "mochi", title: "Same engine, a different app", steps: 3, render: Mochi, sky: { g1: [75, 25], g2: [20, 15], g3: [45, 105], floor: 0.3 },
    notes: "[Sam's Mochi phone.] Same engine, a virtual pet game. Sam types: make Mochi a cat… in a pirate outfit. MOD knows the pet's anatomy: what the pet is versus what it wears. The game never shipped any of this. A player asked for it. For small studios: DLC on autopilot. 1:15–1:45" },
  { id: "look", title: "Look like Instagram", steps: 3, render: Look, sky: { g1: [50, 0], g2: [10, 40], g3: [90, 60], floor: 0.2 },
    notes: "[Back to Leo.] One more: make the app look like Instagram DMs. Keenable reads how Instagram is designed, its colours, gradient, shapes, and maps it onto this app. Nobody coded an Instagram theme. Say WhatsApp or Discord and it does the same. 1:45–2:05" },
  { id: "why", title: "Why it matters", steps: 3, render: Why, sky: { g1: [10, 20], g2: [60, 0], g3: [95, 80], floor: 0.35 },
    notes: "$167B on in-app purchases last year. Games alone close to $190B, 1.6B paying players. Roblox pays creators over a billion a year, but only inside Roblox. MOD is a creator economy for every app, where features are made on demand. And because features are saved, not regenerated, the more people use MOD, the less AI it needs. 2:05–2:35" },
  { id: "finale", title: "It's on your phone", steps: 2, render: Finale, sky: { g1: [20, 15], g2: [80, 30], g3: [50, 100], floor: 0.7 },
    notes: "You've watched it. Now it's yours. Scan this: you're Mia. [Leo sends 'hi Mia 👋'; double-taps their reply.] Ask it for anything. Run out of credits, and CREEM checkout opens right inside the app. (step) Every app, infinitely moddable. This is MOD. 2:35–3:00" },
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
