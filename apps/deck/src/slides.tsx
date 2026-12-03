/// <reference types="vite/client" />
// The pitch: 10 slides, ~3 minutes. Every claim matches README.md / AGENTS.md / docs/brand (test-mode credits, estimates labelled).
import type { CSSProperties } from "react";
import { Count, R, useStep, type Slide } from "./deck";
import { Eyebrow, Icon, Phone, QR, Sparkle, shot } from "./bits";

const LIVE = "https://modengine-production.up.railway.app";
const z = (n: number) => ({ ["--z" as string]: n }) as CSSProperties;

/* ------------------------------------------------------------------ 1 · hook */
const REQUESTS = [
  "add cat stickers so I can send them to Mia",
  "double tap to heart",
  "when's the next bus downtown?",
  "dark mode",
  "add a speaking practice section",
  "a background menu",
  "make it bigger",
  "give mochi a pirate outfit",
  "add a whack-a-mole game",
];
function Hook() {
  const row = [...REQUESTS, ...REQUESTS];
  return (
    <div className="relative h-full">
      <R s={0} fx="fade"><Eyebrow>NS27 Arctic Express · Keenable × CREEM track</Eyebrow></R>
      <h1 className="display" style={{ fontSize: 132, marginTop: 46 }}>
        <R s={0} d={120} fx="blur" as="span" className="chrome block">Every app is</R>
        <R s={0} d={260} fx="blur" as="span" className="chrome block">missing the one</R>
        <R s={0} d={400} fx="blur" as="span" className="block"><span className="holo-text">feature you need.</span></R>
      </h1>

      {/* marquee of real requests from the demo */}
      <R s={1} fx="fade" className="absolute overflow-hidden" style={{ left: -130, right: -130, top: 560, maskImage: "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)" }}>
        <div className="marquee flex w-max gap-6">
          {row.map((r, i) => (
            <span key={i} className="card flex items-center gap-3 whitespace-nowrap" style={{ padding: "18px 30px", fontSize: 30, borderRadius: 999 }}>
              <Sparkle size={22} className="text-lime" /> “{r}”
            </span>
          ))}
        </div>
      </R>

      <div className="absolute flex items-end justify-between" style={{ left: 0, right: 0, bottom: 20 }}>
        <R s={1} fx="pop" d={150} className="flex items-center gap-7">
          <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 80 }} />
          <div className="whitespace-nowrap">
            <div className="display" style={{ fontSize: 34, letterSpacing: 0 }}>Modules on Demand</div>
            <div className="text-muted" style={{ fontSize: 24, marginTop: 8 }}>Ask any app for a feature, in plain words.</div>
          </div>
        </R>
        <R s={2} fx="stamp" style={{ ["--rot" as string]: "-4deg" }}>
          <span className="sticker chromebg whitespace-nowrap" style={{ fontSize: 28, padding: "20px 34px" }}><Sparkle size={24} /> Invent once. Inherit everywhere.</span>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2 · problem */
const BACKLOG: [string, string, string][] = [
  ["cat stickers for our chat", "Open", "Won't fix"],
  ["dark mode please!!", "Planned", "Someday"],
  ["show bus times in the app", "Open", "Out of scope"],
  ["double tap to like a message", "Needs votes", "Duplicate"],
  ["bigger stickers", "Open", "Closed"],
];
function Problem() {
  const step = useStep();
  const dead = step >= 1;
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "1fr 760px", gap: 90 }}>
      <div>
        <R s={0}><Eyebrow n="01">The problem</Eyebrow></R>
        <R s={0} d={120} fx="blur"><h2 className="display chrome" style={{ fontSize: 98, marginTop: 34 }}>Feature requests die in backlogs.</h2></R>
        <R s={1} className="text-muted" style={{ fontSize: 40, lineHeight: 1.35, marginTop: 44, maxWidth: 860 }}>
          Users can't change the apps they live in. Makers can't build everything everyone asks for.
        </R>
        <R s={2} style={{ fontSize: 44, marginTop: 40, fontWeight: 700 }}>
          So the person who wants it most <span className="text-spark">just waits.</span>
        </R>
      </div>
      <div className="relative">
        <R s={0} fx="fade" className="mono text-muted" style={{ fontSize: 18, letterSpacing: ".12em", marginBottom: 18 }}>FEATURE REQUESTS · ILLUSTRATIVE</R>
        <div className="flex flex-col gap-4">
          {BACKLOG.map(([t, a, b], i) => (
            <R key={t} s={0} d={200 + i * 90} fx="right">
              <div
                className="card flex items-center justify-between"
                style={{
                  padding: "24px 30px", fontSize: 30,
                  transition: "transform .9s var(--ease), opacity .9s var(--ease), filter .9s var(--ease)",
                  transitionDelay: `${i * 70}ms`,
                  transform: dead ? `translateY(${i * 6}px) rotate(${(i % 2 ? 1 : -1) * (1.5 + i * 0.6)}deg)` : "none",
                  opacity: dead ? 0.45 : 1, filter: dead ? "saturate(0)" : "none",
                }}
              >
                <span>“{t}”</span>
                <span className="mono" style={{ fontSize: 20, padding: "8px 16px", borderRadius: 999, border: "1.5px solid var(--mod-border)", color: dead ? "var(--brand-spark)" : "var(--brand-holo-cyan)" }}>
                  {dead ? b : a}
                </span>
              </div>
            </R>
          ))}
        </div>
        <R s={2} fx="stamp" className="absolute" style={{ right: 60, bottom: -110, ["--rot" as string]: "-7deg" }}>
          <span className="sticker spark" style={{ fontSize: 46, padding: "22px 40px" }}>Still waiting</span>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 3 · demo: stickers */
function Stickers() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "820px 1fr", gap: 40 }}>
      <div>
        <R s={0}><Eyebrow n="02">Live demo · Messages</Eyebrow></R>
        <R s={0} d={150} fx="pop" className="flex" style={{ marginTop: 40 }}>
          <div className="bubble" style={{ fontSize: 40, maxWidth: 720, lineHeight: 1.25 }}>
            <span className="mono text-cyan" style={{ fontSize: 18, letterSpacing: ".12em", display: "block", marginBottom: 8 }}>LEO ASKS ✨</span>
            “add cat stickers so I can send them to Mia”
          </div>
        </R>
        <R s={1} className="flex items-end gap-6" style={{ marginTop: 56 }}>
          <span className="display holo-text" style={{ fontSize: 150, lineHeight: 0.9, textTransform: "none" }}><Count s={1} to={11.2} dec={1} />s</span>
          <span className="text-muted" style={{ fontSize: 28, lineHeight: 1.3, paddingBottom: 10 }}>from Build to a working<br />sticker tray · measured live</span>
        </R>
        <R s={1} d={300} className="text-muted" style={{ fontSize: 28, marginTop: 26, lineHeight: 1.4 }}>
          Original <i>Gatos</i> pack, licence checked by Keenable (CC0). Quoted at 100 credits.
        </R>
        <R s={2} style={{ fontSize: 34, marginTop: 30, fontWeight: 700 }}>
          Mia gets it too: Leo's purchase <span className="text-lime">included a gift seat.</span>
        </R>
      </div>
      <div className="relative" style={{ height: 860 }}>
        <R s={0} d={250} fx="phone" className="absolute" style={{ left: 40, top: 0, ["--ry" as string]: "-20deg" }}>
          <div className="depth float" style={{ ...z(-8), ["--r" as string]: "-3deg" }}>
            <Phone src="stickers-leo.png" alt="Leo's chat with the new cat sticker tray open" width={330} />
          </div>
          <div className="mono text-muted text-center" style={{ fontSize: 20, marginTop: 18 }}>LEO · INVENTED</div>
        </R>
        <R s={2} fx="phone" className="absolute" style={{ left: 450, top: 50, ["--ry" as string]: "22deg" }}>
          <div className="depth float" style={{ ...z(12), ["--r" as string]: "3deg", animationDelay: "-3s" }}>
            <Phone src="gift-mia.png" alt="Mia's chat with a gift banner: Leo gave you Cat sticker tray" width={330} />
          </div>
          <div className="mono text-muted text-center" style={{ fontSize: 20, marginTop: 18 }}>MIA · GIFTED</div>
        </R>
        <R s={2} d={500} fx="stamp" className="absolute" style={{ left: 640, top: -10, ["--rot" as string]: "8deg" }}>
          <span className="sticker lime" style={{ fontSize: 30 }}>Gift seat!</span>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 4 · demo: the planner routes every ask */
const MOMENTS = [
  { src: "heart.png", icon: "heart", ask: "double tap to heart", route: "App setting", tone: "cyan", note: "Turns on a reaction setting Messages already has. No code written.", alt: "Mia's chat with a heart reaction under a message" },
  { src: "bus.png", icon: "bus", ask: "Miami bus times", route: "Module + live data", tone: "lime", note: "Keenable found Miami-Dade's realtime feed. Checked with real data before publishing.", alt: "A Miami bus arrivals card: 29 min, route 103" },
  { src: "background.png", icon: "menu", ask: "a background menu", route: "Generated module", tone: "pink", note: "A header menu that sets the chat background. Saved per person.", alt: "Mia's chat with a warm gradient background applied" },
  { src: "refine.png", icon: "expand", ask: "make it bigger", route: "Refine", tone: "spark", note: "Edits the sticker tray you already own instead of building a new one.", alt: "The cat sticker tray with larger stickers" },
] as const;
function Moments() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="03">Live demo · one box, many shapes</Eyebrow></R>
      <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 64, marginTop: 22 }}>The planner decides how to build it.</h2></R>
      <div className="grid flex-1 items-start" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 44, marginTop: 40 }}>
        {MOMENTS.map((m, i) => (
          <R key={m.src} s={i} fx="phone" d={i === 0 ? 250 : 0} style={{ ["--ry" as string]: `${-14 + i * 9}deg` }}>
            <div>
              <div className="flex items-center gap-3" style={{ fontSize: 27, fontWeight: 700, marginBottom: 14, minHeight: 40 }}>
                <span className={`text-${m.tone}`}><Icon name={m.icon} size={32} /></span> “{m.ask}”
              </div>
              <div className="relative">
                <div className="phone" style={{ width: 300, height: 520, overflow: "hidden" }}>
                  <img src={shot(m.src)} alt={m.alt} draggable={false} style={{ height: "100%", objectFit: "cover", objectPosition: "top" }} />
                </div>
                <span className={`sticker ${m.tone === "spark" ? "spark" : m.tone} absolute`} style={{ fontSize: 19, left: -14, bottom: 26, transform: "rotate(-5deg)" }}>{m.route}</span>
              </div>
              <div className="text-muted" style={{ fontSize: 22, lineHeight: 1.4, marginTop: 20, maxWidth: 340 }}>{m.note}</div>
            </div>
          </R>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Mochi: players ask for cosmetics and mini-games */
const WARDROBE_SLOTS = ["back", "fur pattern", "tops", "shoes", "neck", "ears", "face", "hats", "held"];
function Mochi() {
  return (
    <div className="grid h-full items-center" style={{ gridTemplateColumns: "900px 1fr", gap: 60 }}>
      <div>
        <R s={0}><Eyebrow n="04">Live demo · Mochi, a pet game</Eyebrow></R>
        <R s={0} d={100} fx="blur"><h2 className="display chrome" style={{ fontSize: 62, marginTop: 24 }}>Game devs don't build cosmetics. Players ask.</h2></R>
        <R s={0} d={250} fx="pop" className="flex" style={{ marginTop: 32 }}>
          <div className="bubble" style={{ fontSize: 31, lineHeight: 1.25, background: "var(--brand-holo-pink)", color: "var(--mod-ink)", boxShadow: "0 24px 60px -24px var(--brand-holo-pink)" }}>
            <span className="mono" style={{ fontSize: 16, letterSpacing: ".12em", display: "block", marginBottom: 6 }}>SAM ASKS ✨</span>
            “give mochi a pirate outfit: hat with skull, eyepatch and a striped shirt”
          </div>
        </R>
        <R s={1} style={{ marginTop: 32 }}>
          <div className="text-muted" style={{ fontSize: 25, lineHeight: 1.4 }}>
            The app declares a <span className="mono text-cyan">wardrobe.add</span> action with 9 slots, anchors and draw order. MOD draws each garment as SVG in the pet's frame; the app sanitises and layers it.
          </div>
          <div className="flex flex-wrap gap-3" style={{ marginTop: 16 }}>
            {WARDROBE_SLOTS.map((t, i) => (
              <R key={t} as="span" s={1} d={200 + i * 60} fx="pop" className="mono" style={{ fontSize: 19, padding: "8px 16px", borderRadius: 999, border: "1.5px solid var(--mod-border)", background: "var(--mod-surface2)" }}>{t}</R>
            ))}
          </div>
        </R>
        <R s={2} className="card flex items-center gap-5" style={{ marginTop: 28, padding: "20px 26px", fontSize: 25, lineHeight: 1.35 }}>
          <span className="sticker lime whitespace-nowrap" style={{ fontSize: 18 }}>+ Games tab</span>
          <span>“add a whack-a-mole game” built a working mini-game that pays coins through <span className="mono text-lime">pet.reward</span>.</span>
        </R>
      </div>
      <div className="relative" style={{ height: 860 }}>
        <R s={0} d={300} fx="phone" className="absolute" style={{ left: 0, top: 70, ["--ry" as string]: "-18deg" }}>
          <div className="depth" style={z(-6)}><Phone src="pet-home.png" alt="Mochi the pet with no outfit" width={300} /></div>
          <div className="mono text-muted text-center" style={{ fontSize: 19, marginTop: 14 }}>BEFORE</div>
        </R>
        <R s={1} fx="phone" className="absolute" style={{ left: 350, top: 0, ["--ry" as string]: "16deg" }}>
          <div className="depth float" style={{ ...z(12), ["--r" as string]: "2deg" }}><Phone src="pet-pirate.png" alt="Mochi wearing a generated pirate hat, eyepatch and striped shirt, shown in the wardrobe" width={330} /></div>
          <div className="mono text-muted text-center" style={{ fontSize: 19, marginTop: 14 }}>ONE SENTENCE LATER</div>
        </R>
        <R s={1} d={450} fx="stamp" className="absolute" style={{ left: 590, top: -20, ["--rot" as string]: "9deg" }}>
          <span className="sticker pink" style={{ fontSize: 26 }}>Arr!</span>
        </R>
        <R s={2} d={200} fx="stamp" className="absolute" style={{ left: -20, bottom: 40, ["--rot" as string]: "-6deg" }}>
          <span className="sticker spark whitespace-nowrap" style={{ fontSize: 22 }}>20% creator · 10% game dev</span>
        </R>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 5 · how it works */
const STAGES = [
  { icon: "brain", tone: "indigo", name: "Planner", tag: "educated in UI/HCI", items: ["29 interaction archetypes", "component library + HCI principles", "the app's own anatomy"], out: "theme · setting · content · refine · new module" },
  { icon: "search", tone: "cyan", name: "Keenable", tag: "researches what it needs", items: ["sources + live public endpoints", "art with licences verified", "design guidelines (Material, WCAG)"], out: "grounded, with sources recorded" },
  { icon: "shield", tone: "pink", name: "Sandbox", tag: "generates + checks it live", items: ["opaque-origin iframe, no network", "every bridge call checked against a manifest", "live render check with real data"], out: "generated code never touches the app" },
  { icon: "coin", tone: "lime", name: "CREEM", tag: "credits, fair by rule", items: ["debited before the build", "fails verification → automatic refund", "prices set by rule, never by the LLM"], out: "pay to invent, pay less to inherit" },
] as const;
function How() {
  return (
    <div className="flex h-full flex-col">
      <R s={0}><Eyebrow n="05">How it works</Eyebrow></R>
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
        <R s={0}><Eyebrow n="06">Marketplace</Eyebrow></R>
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
        <R s={0}><Eyebrow n="07">SDK</Eyebrow></R>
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
      <R s={0}><Eyebrow n="08">What's live</Eyebrow></R>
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
const TRY = [
  { who: "Leo", app: "Messages", url: `${LIVE}/purr?as=leo&qr=1`, tone: "var(--brand-holo-cyan)" },
  { who: "Mia", app: "Messages", url: `${LIVE}/purr?as=mia&qr=1`, tone: "var(--brand-holo-pink)" },
  { who: "Sam", app: "Mochi", url: `${LIVE}/pet?as=sam&qr=1`, tone: "var(--brand-holo-lime)" },
];
function Close() {
  return (
    <div className="flex h-full flex-col">
      <R s={0} fx="blur"><div className="display chrome" style={{ fontSize: 104 }}>Invent once.</div></R>
      <R s={0} d={250} fx="blur"><div className="display holo-text" style={{ fontSize: 104, marginTop: 6, paddingBottom: 6 }}>Inherit everywhere.</div></R>
      <div className="flex flex-1 items-center justify-between" style={{ gap: 40, paddingTop: 20 }}>
        <R s={1} style={{ maxWidth: 440 }}>
          <div style={{ fontSize: 34, lineHeight: 1.35, fontWeight: 700 }}>Try it on your phone.</div>
          <div className="text-muted" style={{ fontSize: 25, lineHeight: 1.45, marginTop: 14 }}>
            Two of you: scan <b className="text-cyan">Leo</b> and <b className="text-pink">Mia</b> and chat with each other. Ask for a feature and watch it land on both phones.
          </div>
          <div className="mono text-muted whitespace-nowrap" style={{ fontSize: 16, marginTop: 22 }}>modengine-production.up.railway.app/demo</div>
          <div className="flex items-center gap-4" style={{ marginTop: 22 }}>
            <img src={`${import.meta.env.BASE_URL}mod-wordmark-on-dark.svg`} alt="MOD" style={{ height: 44 }} />
            <span className="mono text-muted whitespace-nowrap" style={{ fontSize: 15, letterSpacing: ".08em" }}>KEENABLE × CREEM · TEST MODE</span>
          </div>
        </R>
        <div className="flex" style={{ gap: 34 }}>
          {TRY.map((t, i) => (
            <R key={t.who} s={1} fx="pop" d={200 + i * 160} className="text-center">
              <div className="depth" style={z(6 + i * 4)}>
                <div style={{ padding: 8, borderRadius: 28, background: t.tone }}><QR text={t.url} size={340} /></div>
              </div>
              <div className="display" style={{ fontSize: 30, marginTop: 20, letterSpacing: 0 }}>{t.who}</div>
              <div className="mono text-muted" style={{ fontSize: 18, marginTop: 6, letterSpacing: ".1em", textTransform: "uppercase" }}>{t.app}</div>
            </R>
          ))}
        </div>
      </div>
      <Sparkle size={52} className="twinkle text-lime absolute" style={{ right: 200, top: 120 }} />
      <Sparkle size={30} className="twinkle text-pink absolute" style={{ right: 420, top: 230, animationDelay: "-1.4s" }} />
    </div>
  );
}

export const SLIDES: Slide[] = [
  { id: "hook", title: "Modules on Demand", steps: 3, render: Hook, sky: { g1: [18, 12], g2: [88, 22], g3: [60, 100], floor: 0.6 },
    notes: "Every app is missing the one feature you need. (beat) This is MOD, Modules on Demand: you ask any app for a feature in plain words. (step) Invent once. Inherit everywhere. ~15 s" },
  { id: "problem", title: "The problem", steps: 3, render: Problem, sky: { g1: [80, 20], g2: [15, 70], g3: [50, 110], floor: 0.3 },
    notes: "Feature requests die in backlogs. Users can't change the apps they live in, and makers can't build everything. So the person who wants it most just waits. ~15 s" },
  { id: "stickers", title: "Demo: cat stickers", steps: 3, render: Stickers, sky: { g1: [30, 30], g2: [75, 10], g3: [85, 90], floor: 0.25 },
    notes: "Leo types: add cat stickers so I can send them to Mia. About 11 seconds later (measured live) a sticker tray is in his composer. Keenable checked the art's licence. And Mia gets it too: the purchase included a gift seat. ~25 s" },
  { id: "moments", title: "Demo: one box, many shapes", steps: 4, render: Moments, sky: { g1: [50, 0], g2: [10, 40], g3: [90, 60], floor: 0.2 },
    notes: "Same box, different shapes. Double tap to heart: the planner sees Messages already has that setting, so no code. Miami bus times: Keenable finds the realtime feed, and we check it renders real data before publishing. A background menu: a generated module. Make it bigger: it refines the mod you own. ~30 s" },
  { id: "mochi", title: "Demo: Mochi", steps: 3, render: Mochi, sky: { g1: [75, 25], g2: [20, 15], g3: [45, 105], floor: 0.3 },
    notes: "Third app: Mochi, a pet game. Sam asks for a pirate outfit in one sentence. The app only declares a wardrobe action with 9 slots and anchors; MOD draws the clothes as SVG in the pet's frame, and the app sanitises and layers them. 'Add a whack-a-mole game' built a working mini-game tab that pays coins. Game devs don't build cosmetics: players ask, and the 20/10 share pays everyone. ~20 s" },
  { id: "how", title: "How it works", steps: 4, render: How, sky: { g1: [10, 20], g2: [60, 0], g3: [95, 80], floor: 0.35 },
    notes: "The planner is educated in UI/HCI: 29 interaction archetypes, a component library, and the app's own anatomy. Keenable researches sources, art and licences, design guidelines. Code runs in a sandbox with no network, every call checked, live-tested. CREEM debits credits before the build and refunds automatically on failure. ~30 s" },
  { id: "market", title: "Marketplace + economics", steps: 4, render: Market, sky: { g1: [70, 30], g2: [20, 10], g3: [40, 100], floor: 0.3 },
    notes: "Everything built lands in the marketplace. The next person inherits it for about a quarter of the price, 110 vs 30 credits, with zero AI calls. Every inherit is one CREEM transaction: creator 20%, app developer 10%. Credit packs through CREEM checkout. Test mode today. ~25 s" },
  { id: "sdk", title: "SDK", steps: 3, render: Sdk, sky: { g1: [25, 60], g2: [85, 15], g3: [60, 110], floor: 0.3 },
    notes: "Any app joins with one host card: slots, anatomy, data and actions. No engine change: a made-up app resolved correctly from its card alone. ~15 s" },
  { id: "live", title: "What's live", steps: 2, render: Live, sky: { g1: [50, 20], g2: [90, 70], g3: [10, 90], floor: 0.45 },
    notes: "All of this is live right now and was verified end to end today. Test-mode credits; margins are estimates from our cost model. ~10 s" },
  { id: "close", title: "Try it", steps: 2, render: Close, sky: { g1: [20, 15], g2: [80, 30], g3: [50, 100], floor: 0.7 },
    notes: "Invent once. Inherit everywhere. Two of you: scan Leo and Mia and chat with each other; the third code is Mochi. Thank you. ~10 s" },
];
