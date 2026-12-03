/// <reference types="vite/client" />
import {
  ArrowRight, BadgeCheck, Bus, Coins, Gamepad2, Gift, Github, Layers, Mic, Play, Presentation, RefreshCw, Search, ShieldCheck, Smartphone, Sparkles, Sticker, Store, Users, Wand2, X, Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { useMotion } from "./motion";

const B = import.meta.env.BASE_URL; // asset base ("/site/" when the engine serves the site)
const DECK = "https://modengine-production.up.railway.app/deck/";
const DEMO = "https://modengine-production.up.railway.app/demo";
const GITHUB = "https://github.com/FrankPonce/mod";

/* ---------- small brand pieces ---------- */

function Mark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <mask id="mk-gap"><rect width="48" height="48" fill="white" /><rect x="21" y="0" width="27" height="27" rx="8" fill="black" /></mask>
      </defs>
      <rect x="4" y="12" width="32" height="32" rx="9" className="fill-accent" mask="url(#mk-gap)" />
      <rect x="26" y="4" width="18" height="18" rx="5" className="fill-spark" />
    </svg>
  );
}

function Wordmark({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 136 48" className={className} role="img" aria-label="MOD">
      <defs>
        <mask id="wm-gap"><rect width="136" height="48" fill="white" /><rect x="66" y="0" width="26" height="26" rx="8" fill="black" /></mask>
      </defs>
      <g fill="none" className="stroke-ink" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 42V9l16 19 16-19v33" />
        <path d="M100 9v33h9a16.5 16.5 0 0 0 0-33z" />
      </g>
      <rect x="50" y="13" width="30" height="30" rx="8.5" className="fill-accent" mask="url(#wm-gap)" />
      <rect x="70" y="4" width="17" height="17" rx="5" className="fill-spark" />
    </svg>
  );
}

function Star({ className = "", parallax }: { className?: string; parallax?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" data-parallax={parallax}>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" fill="currentColor" />
    </svg>
  );
}

function Badge({ children, tone = "lime", className = "" }: { children: ReactNode; tone?: "lime" | "pink" | "cyan" | "spark"; className?: string }) {
  const tones = { lime: "bg-lime", pink: "bg-pink", cyan: "bg-cyan", spark: "bg-spark" } as const;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-paper-ink shadow-lg ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p data-reveal="left" className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan">
      <Star className="size-3" /> {children}
    </p>
  );
}

function Phone({ src, alt, className = "", style, parallax }: { src: string; alt: string; className?: string; style?: React.CSSProperties; parallax?: number }) {
  return (
    <div className={`phone ${className}`} style={style} data-parallax={parallax}>
      <img src={src} alt={alt} loading="lazy" decoding="async" width={390} height={844} />
    </div>
  );
}

/* ---------- sections ---------- */

function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-bg/75 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3" aria-label="Main">
        <a href="#top" className="flex items-center gap-2 rounded-md" aria-label="MOD home"><Wordmark className="h-6 w-auto" /></a>
        <div className="hidden items-center gap-7 text-sm text-muted md:flex">
          <a className="hover:text-ink" href="#stories">Stories</a>
          <a className="hover:text-ink" href="#phone">On your phone</a>
          <a className="hover:text-ink" href="#how">How it works</a>
          <a className="hover:text-ink" href="#market">Marketplace</a>
          <a className="hover:text-ink" href="#money">Business</a>
          <a className="hover:text-ink" href="#sdk">SDK</a>
        </div>
        <div className="flex items-center gap-2">
          <a href={DECK} className="btn cut btn-ghost hidden items-center gap-1.5 px-4 py-3 text-[11px] [--c:9px] sm:inline-flex"><Presentation className="size-4" /> Deck</a>
          <a href={GITHUB} className="cut btn-ghost hidden p-2.5 [--c:8px] sm:inline-flex" aria-label="MOD on GitHub"><Github className="size-4" /></a>
          <a href={DEMO} className="btn cut btn-spark inline-flex items-center gap-1.5 px-4 py-3 text-[11px] [--c:9px]">Live demo <ArrowRight className="size-4" /></a>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="sky absolute -inset-y-24 inset-x-0" aria-hidden="true" data-parallax="0.3" />
      <div className="grid-lines absolute inset-0" aria-hidden="true" data-parallax="0.15" />
      <Star parallax={0.45} className="twinkle absolute left-[8%] top-24 size-5 text-cyan" />
      <Star parallax={0.7} className="twinkle absolute right-[12%] top-16 size-7 text-pink [animation-delay:1.2s]" />
      <Star parallax={0.25} className="twinkle absolute bottom-24 left-[45%] size-4 text-lime [animation-delay:2s]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 md:pt-20 lg:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0">
          <div data-reveal="blur"><Badge tone="lime" className="mb-6 -rotate-2"><Sparkles className="size-3" /> New! Live at NS27 Arctic Express</Badge></div>
          <h1 className="font-display text-[clamp(1.85rem,8.4vw,4.6rem)] lg:text-[clamp(3rem,4.4vw,3.6rem)] font-extrabold uppercase leading-[0.95] tracking-tight">
            <span data-reveal="blur" style={{ "--d": "40ms" } as React.CSSProperties} className="chrome">The new era of</span>{" "}
            <span data-reveal="blur" style={{ "--d": "130ms" } as React.CSSProperties} className="holo-text">app development</span>{" "}
            <span data-reveal="blur" style={{ "--d": "220ms" } as React.CSSProperties} className="chrome">is here.</span>
          </h1>
          <p data-reveal="up" style={{ "--d": "300ms" } as React.CSSProperties} className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            Ask <em className="not-italic text-ink">any app</em> for a feature in plain words. MOD invents it, proves it safe in a sandbox, and installs it live.
            Everyone who asks after you <strong className="text-ink">inherits it in under a second, with zero AI calls</strong>, and you earn on every one.
          </p>
          <div data-reveal="up" style={{ "--d": "370ms" } as React.CSSProperties} className="mt-8 flex flex-wrap gap-3">
            <a href={DEMO} className="btn cut btn-chrome inline-flex items-center gap-2 px-6 py-4">
              <Zap className="size-4" /> Try the live demo
            </a>
            <button type="button" onClick={openPromo} className="btn cut btn-spark inline-flex items-center gap-2 px-6 py-4">
              <Play className="size-4 fill-current" /> Watch the promo
            </button>
            <a href={DECK} className="btn cut btn-ghost inline-flex items-center gap-2 px-6 py-4">
              <Presentation className="size-4" /> Pitch deck
            </a>
            <a href={GITHUB} className="btn cut btn-ghost inline-flex items-center gap-2 px-6 py-4">
              <Github className="size-4" /> Read the code
            </a>
          </div>
          <p data-reveal="left" style={{ "--d": "440ms" } as React.CSSProperties} className="mt-8 font-display text-sm font-semibold uppercase tracking-wide text-indigo">Invent once. Inherit everywhere.</p>
        </div>

        <div data-reveal="right" style={{ "--d": "175ms" } as React.CSSProperties} className="relative mx-auto h-[440px] w-full max-w-[460px] sm:h-[520px]">
          <Phone src={`${import.meta.env.BASE_URL}shots/stickers.png`} alt="Messages app with a cat sticker tray that MOD generated on request" className="float absolute left-0 top-6 w-[48%] [--r:-6deg]" style={{ transform: "rotate(-6deg)" }} parallax={0.06} />
          <Phone src={`${import.meta.env.BASE_URL}shots/speaking.png`} alt="Speaking lessons tab that MOD added to the Flashcards app" className="float absolute right-0 top-0 w-[48%] [--r:5deg] [animation-delay:1.5s]" style={{ transform: "rotate(5deg)" }} parallax={0.14} />
          <div className="absolute left-[30%] top-0" data-parallax="0.12"><Badge tone="pink" className="rotate-[-8deg]">Invented in ~10 s</Badge></div>
          <div className="absolute bottom-16 right-[6%]" data-parallax="0.08"><Badge tone="lime" className="rotate-[6deg]">0 AI calls to inherit</Badge></div>
          <div className="absolute bottom-4 left-[10%]" data-parallax="0.16"><Badge tone="cyan" className="rotate-[-3deg]">+20% to the inventor</Badge></div>
        </div>
      </div>
    </section>
  );
}

const REQUESTS = [
  "add cat stickers so I can send them to Mia", "dark mode", "add a speaking practice section",
  "I want a card with the Miami bus arrivals", "make everything bigger for my dad", "night mode",
  "I want to practise pronunciation", "let me change the background",
];

function Ticker() {
  const row = [...REQUESTS, ...REQUESTS];
  return (
    <div className="relative border-y border-line bg-surface py-4" aria-label="Real requests people typed into the demo">
      <div className="overflow-hidden">
        <ul className="marquee flex w-max gap-8">
          {row.map((r, i) => (
            <li key={i} aria-hidden={i >= REQUESTS.length} className="flex items-center gap-8 whitespace-nowrap font-display text-sm font-semibold uppercase tracking-wide text-muted">
              <span>“{r}”</span><Star className="size-3 text-spark" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const STATS = [
  { big: "< 1 s", label: "to inherit a feature someone already invented" },
  { big: "0", label: "model calls on inherit. Turn the AI off: every mod still runs" },
  { big: "20%", label: "of every inherit goes to the person who asked first" },
  { big: "100%", label: "refund, automatically, if a build fails verification" },
];

function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16" aria-label="MOD in numbers">
      <dl data-stagger="66" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.big} className="holo-border rounded-3xl p-5 sm:p-6">
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <span className="chrome block font-display text-4xl font-extrabold sm:text-5xl">{s.big}</span>
              <span className="mt-2 block text-sm leading-snug text-muted">{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type Story = { icon: ReactNode; tag: string; title: string; ask: string; body: string; proof: string[]; img: string; alt: string; tone: "pink" | "lime" | "cyan" };
const STORIES: Story[] = [
  {
    icon: <Sticker className="size-5" />, tag: "Messages · Leo & Mia", tone: "pink",
    title: "Stickers for two, in one ask.",
    ask: "add cat stickers so I can send them to Mia",
    body: "MOD finds an original sticker pack, Keenable confirms its CC0 licence, and a sticker tray drops into Leo's composer, right where stickers belong. Leo's purchase includes a second seat, so Mia gets a gift banner and the same tray. The stickers arrive as real messages.",
    proof: ["Licence checked by Keenable", "Gift seat for the other person", "Placed by UI-pattern rules"],
    img: `${import.meta.env.BASE_URL}shots/stickers.png`, alt: "Mia's chat with a cat sticker tray and a sent sticker",
  },
  {
    icon: <Mic className="size-5" />, tag: "Flashcards · Leo → Sam", tone: "lime",
    title: "Invent it for 110. Inherit it for 30.",
    ask: "add a speaking practice section",
    body: "MOD asks one question (which decks?) with real counts, then builds a Speaking tab with text-to-speech, the microphone and scoring. Later Sam, a stranger, asks “I want to practise pronunciation.” MOD recognises the same feature: Sam inherits it instantly, and Leo earns credits.",
    proof: ["Clarifies only what matters", "Same feature, different words", "Creator gets 20%"],
    img: `${import.meta.env.BASE_URL}shots/speaking.png`, alt: "Generated Speaking lessons tab in the Flashcards app, with the decks Leo chose",
  },
  {
    icon: <Gamepad2 className="size-5" />, tag: "Mochi · a virtual-pet game", tone: "pink",
    title: "Cosmetics and mini-games, on demand.",
    ask: "a pirate outfit",
    body: "Mochi is a pet game whose wardrobe MOD fills. Ask for a pirate outfit and you get a hat, an eyepatch and a striped shirt drawn to fit the pet, each sorted into a 9-slot clothing taxonomy: hats, face, neck, tops, shoes, ears, fur pattern, back and held items. Ask for “a whack-a-mole game” and a working mini-game tab appears that pays out coins. The game dev never had to build either; creators earn 20% on every inherit and the game dev 10%.",
    proof: ["Drawn to fit the pet", "9-slot clothing taxonomy", "Mini-games that pay coins"],
    img: `${import.meta.env.BASE_URL}shots/mochi-pirate.png`, alt: "Mochi wearing a generated pirate tricorn hat, eyepatch and striped shirt, with the three new items marked Wearing in the wardrobe",
  },
  {
    icon: <Bus className="size-5" />, tag: "Live data · Miami", tone: "cyan",
    title: "Real-time data, zero backend.",
    ask: "I want a card with the Miami bus arrivals",
    body: "MOD researches a public transit feed and generates a live card. The module never touches the network itself: it asks the app, the app asks the engine, and the engine fetches only from approved HTTPS hosts. Refresh it, or drop it into the chat.",
    proof: ["Approved hosts only", "Server-side fetch, no cookies", "Share it into the chat"],
    img: `${import.meta.env.BASE_URL}shots/bus.png`, alt: "Generated Miami bus arrivals card showing the next bus in 29 minutes",
  },
];

function Stories() {
  return (
    <section id="stories" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
      <Eyebrow>Four asks. Four new features. Zero developers.</Eyebrow>
      <h2 data-reveal="up" className="max-w-3xl font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
        <span className="chrome">Your users already know what to build.</span>
      </h2>
      <p data-reveal="up" style={{ "--d": "75ms" } as React.CSSProperties} className="mt-4 max-w-2xl text-lg text-muted">Real screens from the live demo. One engine, three apps (Messages, Flashcards and Mochi), no app-specific code.</p>

      <div className="mt-12 space-y-8">
        {STORIES.map((s, i) => (
          <article key={s.title} data-reveal={i % 2 ? "right" : "left"} className={`holo-border grid items-center gap-8 overflow-hidden rounded-[2rem] p-6 sm:p-10 ${i % 2 ? "md:grid-cols-[300px_1fr]" : "md:grid-cols-[1fr_300px]"}`}>
            <div className={`min-w-0 ${i % 2 ? "md:order-2" : ""}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid size-10 place-items-center rounded-2xl bg-surface2 text-cyan">{s.icon}</span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{s.tag}</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-extrabold uppercase leading-tight sm:text-3xl">{s.title}</h3>
              <p className="mt-4 inline-block rounded-2xl rounded-bl-md bg-accent px-4 py-3 text-on-accent">“{s.ask}”</p>
              <p className="mt-5 leading-relaxed text-muted">{s.body}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {s.proof.map((p) => <li key={p}><Badge tone={s.tone}><BadgeCheck className="size-3" /> {p}</Badge></li>)}
              </ul>
            </div>
            <Phone parallax={0.07} src={s.img} alt={s.alt} className={`mx-auto w-[240px] md:w-full ${i % 2 ? "md:order-1 rotate-[-2deg]" : "rotate-[2deg]"}`} />
          </article>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { icon: <Wand2 className="size-5" />, n: "01", title: "Plan", body: "A planner that knows UI and HCI design, plus your app's own anatomy (its slots, data and actions), decides the route: a theme, a setting, content, or a brand-new module. Stickers go in the composer, never a tab." },
  { icon: <Search className="size-5" />, n: "02", title: "Research", body: "Keenable reads the real sources before a line is written: API docs, design guidelines, accessibility rules, asset licences. Every source is recorded on the module." },
  { icon: <ShieldCheck className="size-5" />, n: "03", title: "Build & verify", body: "An LLM writes one small module. It runs in an opaque-origin sandbox with no network, and reaches the app only through a bridge that checks every call against its manifest." },
  { icon: <Coins className="size-5" />, n: "04", title: "Pay & spread", body: "CREEM test-mode credits pay for the build, reversed automatically on failure. Then it's in the registry: the next person inherits it instantly, and the inventor gets 20%." },
];

function How() {
  return (
    <section id="how" className="relative scroll-mt-20 overflow-hidden border-y border-line bg-surface py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Eyebrow>How it works</Eyebrow>
        <h2 data-reveal="up" className="max-w-3xl font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
          <span className="chrome">From a sentence to a shipped feature.</span>
        </h2>
        <ol data-stagger="66" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="relative rounded-3xl border border-line bg-bg p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-2xl holo-fill text-paper-ink">{s.icon}</span>
                <span className="font-display text-3xl font-extrabold text-line">{s.n}</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-extrabold uppercase">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>

        <div data-stagger="84" className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-bg p-6 sm:p-8">
            <Badge tone="spark">AI off</Badge>
            <p className="mt-4 font-display text-2xl font-extrabold uppercase leading-tight">The AI is the developer, <span className="holo-text">not the product.</span></p>
            <p className="mt-3 text-muted">Inference is only used to invent. Installed modules are plain, sandboxed software: switch the AI off and every one of them keeps running.</p>
          </div>
          <div className="rounded-3xl border border-line bg-bg p-6 sm:p-8">
            <Badge tone="cyan">Any app</Badge>
            <p className="mt-4 font-display text-2xl font-extrabold uppercase leading-tight">One host card. <span className="holo-text">Your app is moddable.</span></p>
            <p className="mt-3 text-muted">An app describes its slots, data and actions once. The engine never names an app: Messages, Flashcards and Mochi run on exactly the same pipeline.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const MARKET = "https://modengine-production.up.railway.app/market";

function Marketplace() {
  return (
    <section id="market" className="relative scroll-mt-20 overflow-hidden py-20">
      <div className="sky absolute -inset-y-24 inset-x-0 opacity-60" aria-hidden="true" data-parallax="0.25" />
      <div className="relative mx-auto max-w-6xl px-5">
        <Eyebrow>The marketplace</Eyebrow>
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <h2 data-reveal="up" className="max-w-3xl font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
            <span className="chrome">The app store where </span><span className="holo-text">users write the apps.</span>
          </h2>
          <a data-reveal="right" href={MARKET} className="btn cut btn-chrome inline-flex w-fit items-center gap-2 px-6 py-4"><Store className="size-4" /> Browse the marketplace</a>
        </div>
        <p data-reveal="up" style={{ "--d": "75ms" } as React.CSSProperties} className="mt-5 max-w-2xl text-lg text-muted">Every feature anyone invents lands in a public registry the moment it passes verification. Browse what people asked for, see who made it and what it earned, and inherit it for a quarter of the price.</p>

        <figure data-reveal="zoom" className="mt-10">
          <div className="holo-border overflow-hidden rounded-[1.6rem] p-1.5">
            <div className="flex items-center gap-2 rounded-t-[1.2rem] bg-surface2 px-4 py-2.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-spark" /><span className="size-2.5 rounded-full bg-lime" /><span className="size-2.5 rounded-full bg-cyan" />
              <span className="ml-3 truncate rounded-full bg-bg px-3 py-1 font-mono text-[11px] text-muted">modengine-production.up.railway.app/market</span>
            </div>
            <picture>
              <source media="(max-width: 639px)" srcSet={`${B}shots/market-mobile.png`} />
              <img src={`${B}shots/market.png`} alt="MOD Marketplace: cards for Cat sticker tray, Send location, Speaking, Vehicles and two dark modes, each with creator, app, placement, inherit price, downloads and creator earnings" loading="lazy" decoding="async" width={1280} height={860} className="block w-full rounded-b-[1.2rem] bg-paper" />
            </picture>
          </div>
          <figcaption className="mt-3 text-center text-sm text-muted">Live from the demo registry. Every card is a mod someone asked for.</figcaption>
        </figure>

        <ul data-stagger="60" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <Users className="size-5" />, t: "Made by users", b: "Each listing shows who asked for it, which app it's for, and where it lives: a header button, a tab, the composer." },
            { icon: <Coins className="size-5" />, t: "Creators get paid", b: "Downloads and creator earnings are on every card. 20% of each inherit goes straight to the inventor." },
            { icon: <Gift className="size-5" />, t: "Gifts and spread", b: "Sticker trays come with a seat for your friend, and a message sent with a mod offers “Get this feature” to whoever receives it." },
            { icon: <Layers className="size-5" />, t: "Cross-app by design", b: "Themes work in any app with token roles: Flashcards' dark mode and Messages' pink dark come from one theme engine." },
          ].map((f) => (
            <li key={f.t} className="rounded-3xl border border-line bg-surface p-6">
              <span className="grid size-10 place-items-center rounded-2xl bg-surface2 text-pink">{f.icon}</span>
              <p className="mt-4 font-display text-base font-extrabold uppercase">{f.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.b}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const APP_ORIGIN = "https://modengine-production.up.railway.app";
const PHONE_LINKS = [
  { id: "leo", who: "Leo", app: "Messages", href: `${APP_ORIGIN}/purr?as=leo&qr=1`, note: "Chat as Leo. Ask ✨ for cat stickers." },
  { id: "mia", who: "Mia", app: "Messages", href: `${APP_ORIGIN}/purr?as=mia&qr=1`, note: "Give this one to a friend: Leo and Mia message each other." },
  { id: "mochi", who: "Sam", app: "Mochi", href: `${APP_ORIGIN}/pet?as=sam&qr=1`, note: "Raise Mochi. Ask for a pirate outfit or a mini-game." },
];

function TryOnPhone() {
  return (
    <section id="phone" className="relative scroll-mt-20 overflow-hidden border-y border-line bg-surface py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Eyebrow>Try it on your phone</Eyebrow>
        <h2 data-reveal="up" className="max-w-3xl font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
          <span className="chrome">Scan it. </span><span className="holo-text">Ask it. Keep it.</span>
        </h2>
        <p data-reveal="up" style={{ "--d": "75ms" } as React.CSSProperties} className="mt-4 max-w-2xl text-lg text-muted">
          Scan Leo on your phone and Mia on a friend's, and message each other for real. Each app opens full screen; use Add to Home Screen to install it, and the CREEM checkout opens right inside the app.
        </p>
        <ul data-stagger="80" className="mt-10 grid gap-4 sm:grid-cols-3">
          {PHONE_LINKS.map((l) => (
            <li key={l.id} className="holo-border flex flex-col items-center rounded-[2rem] p-6 text-center">
              <img src={`${import.meta.env.BASE_URL}qr/${l.id}.svg`} alt={`QR code that opens ${l.app} as ${l.who}`} width={176} height={176} loading="lazy" className="size-44 rounded-2xl bg-paper p-2" />
              <p className="mt-5 font-display text-lg font-extrabold uppercase">{l.who} · {l.app}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{l.note}</p>
              <a href={l.href} className="btn cut btn-ghost mt-4 inline-flex items-center gap-1.5 px-4 py-3 text-[11px] [--c:9px]">
                <Smartphone className="size-4" /> Open as {l.who}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PRICE_LINES = [
  ["Generated UI module", 60], ["Declarative (theme, card, setting)", 10], ["Your app's data", 20],
  ["Keenable research", 10], ["Licensed or drawn artwork", 10], ["Mic / speech", 20], ["Live web data", 20],
] as const;

function Money() {
  const split = [
    { label: "Inventor", pct: 20, cls: "bg-spark" },
    { label: "App developer", pct: 10, cls: "bg-cyan" },
    { label: "MOD", pct: 70, cls: "bg-accent" },
  ];
  return (
    <section id="money" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <Eyebrow>Business model, powered by CREEM</Eyebrow>
      <h2 data-reveal="up" className="max-w-4xl font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
        <span className="chrome">Every reuse is </span><span className="holo-text">almost pure margin.</span>
      </h2>
      <p data-reveal="up" style={{ "--d": "75ms" } as React.CSSProperties} className="mt-5 max-w-2xl text-lg text-muted">AI features usually pay for inference on every single use. MOD pays for it once, when a feature is invented. After that it's ordinary software: an inherit costs roughly nothing to serve, so the bigger the registry gets, the cheaper features get for users and the more profitable each one is.</p>

      <div data-stagger="84" className="mt-10 grid gap-4 lg:grid-cols-3">
        <div className="holo-border rounded-[2rem] p-6 sm:p-8 lg:col-span-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Speaking practice, from the demo</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface2 p-5">
              <p className="text-sm text-muted">Leo invents</p>
              <p className="chrome font-display text-4xl font-extrabold">110</p>
              <p className="text-sm text-muted">credits · ≈ €1.10</p>
            </div>
            <div className="rounded-2xl bg-surface2 p-5">
              <p className="text-sm text-muted">Sam inherits</p>
              <p className="holo-text font-display text-4xl font-extrabold">30</p>
              <p className="text-sm text-muted">credits, instantly</p>
            </div>
          </div>
          <p className="mt-6 text-sm font-semibold">Where Sam's 30 credits go</p>
          <div className="mt-3 flex h-4 overflow-hidden rounded-full" role="img" aria-label="Inventor 20 percent, app developer 10 percent, MOD 70 percent">
            {split.map((s) => <span key={s.label} className={s.cls} style={{ width: `${s.pct}%` }} />)}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            {split.map((s) => <li key={s.label} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${s.cls}`} />{s.label} {s.pct}%</li>)}
          </ul>
          <p className="mt-4 text-sm text-muted">One balanced CREEM transaction. Model calls for this inherit: <strong className="text-ink">zero.</strong></p>
        </div>

        <div className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Credit packs · CREEM checkout</p>
          <ul className="mt-5 space-y-3">
            <li className="flex items-baseline justify-between rounded-2xl bg-surface2 px-4 py-3"><span className="font-display font-extrabold">1,000 credits</span><span className="text-muted">€10</span></li>
            <li className="flex items-baseline justify-between rounded-2xl bg-surface2 px-4 py-3"><span className="font-display font-extrabold">3,000 credits</span><span className="text-muted">€25</span></li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted">Packs, not per-feature checkouts: CREEM's 3.9% + $0.40 per order drops to about 7.9% on a €10 pack and 5.5% on €25. Credits also make rebates and agent payments possible.</p>
        </div>
      </div>

      <div data-stagger="72" className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Itemised quote, never set by an LLM</p>
          <ul className="mt-4 divide-y divide-line text-sm">
            {PRICE_LINES.map(([l, c]) => <li key={l} className="flex justify-between py-2"><span className="text-muted">{l}</span><span className="font-semibold">{c}</span></li>)}
          </ul>
          <p className="mt-3 text-sm text-muted">Inherit = 25% of invent. Adapt an existing mod = 50%.</p>
        </div>
        <div className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Unit economics (estimates)</p>
          <dl className="mt-4 space-y-4 text-sm">
            <div><dt className="text-muted">Code invent: ≈ $0.30–0.60 model + ≈ $0.03 research</dt><dd className="font-semibold">priced 100–110 credits (≈ €1.00–1.10)</dd></div>
            <div><dt className="text-muted">Theme invent: ≈ $0.02–0.05</dt><dd className="font-semibold">priced 20 credits (≈ €0.20)</dd></div>
            <div><dt className="text-muted">Inherit: ≈ $0.00 inference</dt><dd className="font-semibold">priced 5–30 credits, ~100% gross margin</dd></div>
          </dl>
          <p className="mt-4 text-xs text-muted">From the spec's cost model, 1 credit = €0.01. Credits are CREEM test mode in the demo.</p>
        </div>
        <div className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Who pays, who earns</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li><strong>Users</strong> <span className="text-muted">buy credit packs and spend them in any MOD app.</span></li>
            <li><strong>Creators</strong> <span className="text-muted">earn 20% of every inherit, so publishing pays.</span></li>
            <li><strong>App developers</strong> <span className="text-muted">earn 10% of every inherit inside their app.</span></li>
            <li><strong>Next</strong> <span className="text-muted">SDK Pro for app teams and pay-per-call access for AI agents (roadmap).</span></li>
          </ul>
        </div>
      </div>

      <div data-reveal="zoom" className="holo-fill mt-4 flex flex-col items-start gap-4 rounded-[2rem] p-6 text-paper-ink sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="font-display text-xl font-extrabold uppercase leading-tight sm:text-2xl">The flywheel: more mods → more inherits → cheaper features → more users → more mods.</p>
        <RefreshCw className="size-10 shrink-0" aria-hidden="true" />
      </div>
    </section>
  );
}

const SDK_POINTS = [
  ["Slots", "header.actions, nav.tab, screen, inline.card, composer tray, settings.section, theme.tokens and more."],
  ["Data contracts", "your DataProvider answers mod.data.get and enforces the scope the user picked."],
  ["Bridge", "mod.data · mod.net · mod.host.act · mod.speech · mod.state · mod.ui, each checked against the manifest."],
  ["Sandbox", "opaque-origin iframe with a no-network CSP. Generated code never runs in your app."],
  ["Themes", "token-role CSS variables, so dark modes and fonts fit your app, with WCAG contrast fixed."],
] as const;

function Developers() {
  return (
    <section id="sdk" className="scroll-mt-20 border-y border-line bg-surface py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div className="min-w-0">
          <Eyebrow>For developers · the MOD SDK</Eyebrow>
          <h2 data-reveal="up" className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl">
            <span className="chrome">Make your app </span><span className="holo-text">moddable.</span>
          </h2>
          <p data-reveal="up" style={{ "--d": "75ms" } as React.CSSProperties} className="mt-5 text-lg text-muted">Describe your app once with a host card: the slots you offer, the data a mod may read, the actions it may take. Wrap your app, render the slots. That's the whole integration. Your users build your backlog, and you earn 10% of every inherit in your app.</p>
          <ul data-stagger="42" className="mt-6 space-y-3 text-sm">
            {SDK_POINTS.map(([t, b]) => (
              <li key={t} className="flex gap-3"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-lime" /><span><strong>{t}:</strong> <span className="text-muted">{b}</span></span></li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">Proof it's app-agnostic: the engine never names an app, and a made-up “Tunes” app was resolved correctly from its card alone.</p>
        </div>
        <div data-reveal="right" data-parallax="0.05" className="min-w-0 rounded-[1.6rem] border border-line bg-bg p-1.5 shadow-2xl">
          <div className="flex items-center gap-2 px-4 py-2.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-spark" /><span className="size-2.5 rounded-full bg-lime" /><span className="size-2.5 rounded-full bg-cyan" />
            <span className="ml-3 font-mono text-[11px] text-muted">host.ts · main.tsx</span>
          </div>
          <pre className="overflow-x-auto rounded-[1.2rem] bg-surface p-5 font-mono text-[12.5px] leading-relaxed sm:text-[13px]"><code>{SDK_CODE}</code></pre>
        </div>
      </div>
    </section>
  );
}

const SDK_CODE = `// 1. Describe your app once
export const card: HostCard = {
  hostId: "flashcards",
  slots: ["header.actions", "nav.tab", "inline.card"],
  dataContracts: ["decks.v1", "cards.v1"],
  actions: [{ id: "decks.add", /* … */ }],
  deviceCapabilities: ["speech.speak", "speech.recognize"],
};

// 2. Wrap your app
<ModProvider actor={user.id} card={card} data={myData}>
  <App />
</ModProvider>

// 3. Render a slot wherever mods may appear
const tabs = useSlot("nav.tab");
tabs.map((m) => <ModScreen install={m} />);`;

const SPONSORS = [
  { name: "Keenable", role: "Research", body: "Reads API docs, design and accessibility guidance, and asset licences before anything is generated. Sources are stored with the module." },
  { name: "CREEM", role: "Payments", body: "Credits, debits before paid work, automatic reversal on failure, and the inherit split, all as balanced test-mode transactions." },
  { name: "Verda", role: "Inference", body: "Fast open-model inference for resolving requests and generating modules, alongside Claude." },
];

function BuiltWith() {
  return (
    <section id="built-with" className="scroll-mt-20 border-t border-line bg-surface py-20">
      <div className="mx-auto max-w-6xl px-5">
        <Eyebrow>Built with</Eyebrow>
        <h2 data-reveal="up" className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-5xl"><span className="chrome">The stack behind the magic.</span></h2>
        <div data-stagger="72" className="mt-10 grid gap-4 md:grid-cols-3">
          {SPONSORS.map((s) => (
            <div key={s.name} className="rounded-3xl border border-line bg-bg p-6">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">{s.role}</p>
              <p className="mt-2 font-display text-2xl font-extrabold">{s.name}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Edit this list to add teammates. */
const TEAM = [{ name: "Frank Ponce", role: "Builder", href: "https://github.com/FrankPonce" }];

function Finale() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="sky absolute -inset-y-24 inset-x-0 opacity-80" aria-hidden="true" data-parallax="0.25" />
      <div className="relative mx-auto max-w-4xl px-5 text-center">
        <div data-reveal="zoom"><Mark className="mx-auto size-16" /></div>
        <h2 data-reveal="up" className="mt-6 font-display text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
          <span className="chrome">Invent once.</span><br /><span className="holo-text">Inherit everywhere.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">Three apps, one engine. Open the demo on a laptop, or scan a QR code and ask for something.</p>
        <div data-reveal="up" style={{ "--d": "100ms" } as React.CSSProperties} className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={DEMO} className="btn cut btn-chrome inline-flex items-center gap-2 px-7 py-4"><Zap className="size-4" /> Open the live demo</a>
          <a href={DECK} className="btn cut btn-ghost inline-flex items-center gap-2 px-7 py-4"><Presentation className="size-4" /> Pitch deck</a>
          <a href={GITHUB} className="btn cut btn-ghost inline-flex items-center gap-2 px-7 py-4"><Github className="size-4" /> FrankPonce/mod</a>
        </div>
        <div className="mt-16">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Team</p>
          <ul data-stagger="54" className="mt-4 flex flex-wrap justify-center gap-3">
            {TEAM.map((t) => (
              <li key={t.name}>
                <a href={t.href} className="cut btn-ghost inline-flex items-center gap-3 px-4 py-2 [--c:10px]">
                  <span className="grid size-8 place-items-center rounded-full holo-fill font-display text-xs font-extrabold text-paper-ink">{t.name.split(" ").map((w) => w[0]).join("")}</span>
                  <span className="text-left text-sm"><span className="block font-semibold">{t.name}</span><span className="block text-muted">{t.role}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line px-5 py-8 text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
        <Wordmark className="h-5 w-auto" />
        <p className="text-center">Built at NS27 Arctic Express Ground Hack · Keenable × CREEM track · 3 Dec 2026 · MIT licence</p>
      </div>
    </footer>
  );
}

/* ---------- promo video ---------- */

const PROMO = `${import.meta.env.BASE_URL}video/mod-promo.mp4`;
const POSTER = `${import.meta.env.BASE_URL}video/mod-promo-poster.jpg`;

function openPromo() {
  const dialog = document.getElementById("promo-dialog") as HTMLDialogElement | null;
  if (!dialog) return;
  dialog.showModal();
  dialog.querySelector("video")?.play().catch(() => {});
}

function PromoDialog() {
  const close = (d: HTMLDialogElement) => { d.querySelector("video")?.pause(); d.close(); };
  return (
    <dialog
      id="promo-dialog"
      aria-label="MOD promo video"
      onClose={(e) => e.currentTarget.querySelector("video")?.pause()}
      onClick={(e) => { if (e.target === e.currentTarget) close(e.currentTarget); }}
      className="m-auto w-[min(1100px,94vw)] max-w-none overflow-visible bg-transparent p-0 text-ink backdrop:bg-bg/85 backdrop:backdrop-blur-md"
    >
      <div className="holo-border overflow-hidden rounded-[1.4rem] p-1.5">
        <video src={PROMO} poster={POSTER} controls playsInline preload="none" className="block aspect-video w-full rounded-[1rem] bg-bg" />
      </div>
      <button type="button" onClick={(e) => close(e.currentTarget.closest("dialog")!)} className="btn cut btn-ghost absolute -top-12 right-0 inline-flex items-center gap-1.5 px-4 py-3 text-[11px] [--c:9px]">
        <X className="size-4" /> Close
      </button>
    </dialog>
  );
}

function Promo() {
  return (
    <section id="promo" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-16">
      <Eyebrow>The 2-minute promo</Eyebrow>
      <button type="button" onClick={openPromo} data-reveal="zoom" aria-label="Play the 2-minute MOD promo video" className="group holo-border relative block w-full overflow-hidden rounded-[2rem] p-1.5 text-left">
        <img src={POSTER} alt="" loading="lazy" decoding="async" width={1280} height={720} className="block aspect-video w-full rounded-[1.6rem] object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="cut btn-spark grid size-14 place-items-center transition-transform duration-300 [--c:12px] group-hover:scale-110 sm:size-24 sm:[--c:20px]">
            <Play className="ml-1 size-6 fill-current sm:size-10" />
          </span>
        </span>
        <span className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6"><Badge tone="lime" className="-rotate-2">▶ Watch · 2:00 · sound on</Badge></span>
      </button>
    </section>
  );
}

export default function App() {
  useMotion();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Ticker />
        <Promo />
        <Stats />
        <Stories />
        <TryOnPhone />
        <Marketplace />
        <How />
        <Money />
        <Developers />
        <BuiltWith />
        <Finale />
      </main>
      <Footer />
      <PromoDialog />
    </>
  );
}
