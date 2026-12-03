# Lovable prompt for the MOD landing page

Paste everything inside the block below into a new Lovable project. Then upload the images listed under **Assets** (from `apps/site/public/` in this repo) and ask Lovable to use them where the prompt names them.

```text
Build a single-page marketing website for MOD (Modules on Demand). It's a hackathon submission page, so it has to look amazing on a laptop and on a phone, load fast, and be accessible.

## The product, in one breath
MOD lets anyone ask any app for a feature in plain words. A planner that knows UI/HCI design and the app's own anatomy picks the route, Keenable researches the sources (API docs, design guidelines, asset licences), an LLM generates a small module that runs in a sandbox, and CREEM test-mode credits pay for it (refunded automatically if the build fails). Everyone who asks for the same thing later inherits it instantly with zero AI calls, and the person who invented it earns 20%.

## Vibe
"THE NEW ERA OF APP DEVELOPMENT IS HERE." Enthusiastic, Y2K-American energy, yet sleek and professional. Think chrome type, iridescent holographic accents, four-point sparkle stars, tilted sticker badges, glossy pill buttons, on a deep night-blue background. Big bold claims, with the proof right underneath. Not cluttered, not cheesy: generous spacing, clean grid, one idea per section.

## Brand
- Name: MOD. Wordmark: "M", then a rounded indigo square with a small coral square snapping into its top-right corner (a module plugging into an app), then "D". Use the uploaded SVG.
- Tagline: "Invent once. Inherit everywhere."
- Colours (define as CSS variables / Tailwind theme tokens, don't hard-code in components):
  - background night #0a0b18, surface #13152a, raised surface #1c1f3a, border #2a2e52
  - text #f4f4fa, muted text #a3a8c3
  - product indigo #4f46e5, bright indigo for text on dark #8b84ff
  - coral spark #ff6b4a (primary CTA, the module tile)
  - holo cyan #7cf7ff, holo pink #ff7ad9, holo lime #d4ff5a (gradients, badges, borders; not body text)
  - chrome gradient for display headings: #ffffff → #c9cfdf (48%) → #8d96ad (52%) → #ffffff
- Type: display "Unbounded" (Google Fonts, weights 600 and 800), uppercase, tight leading. Body: system-ui stack. Small labels: monospace, uppercase, wide letter-spacing.
- Motion: slow horizontal marquee, gentle float on phone mockups, twinkling stars, a slowly shifting holo gradient on key words. Disable all of it under prefers-reduced-motion.

## Sections (in order)

1. Sticky nav: wordmark left; links Stories, How it works, Marketplace, Business, SDK; GitHub icon button; coral pill "Live demo →" linking to https://modengine-production.up.railway.app/demo

2. Hero (night sky: soft indigo/pink/cyan glows + faint grid fading out)
   - Lime sticker badge, slightly rotated: "✦ NEW! LIVE AT NS27 ARCTIC EXPRESS"
   - H1 (chrome text, "APP DEVELOPMENT" in animated holo gradient): "THE NEW ERA OF APP DEVELOPMENT IS HERE."
   - Sub: "Ask any app for a feature in plain words. MOD invents it, proves it safe in a sandbox, and installs it live. Everyone who asks after you inherits it in under a second, with zero AI calls, and you earn on every one."
   - Buttons: chrome pill "⚡ Try the live demo" → demo URL; outline pill "Read the code" → https://github.com/FrankPonce/mod
   - Small line in Unbounded, bright indigo: "INVENT ONCE. INHERIT EVERYWHERE."
   - Right side: two tilted phone mockups with chrome bezels (stickers.png and speaking.png), with floating rotated badges: "Invented in ~10 s" (pink), "0 AI calls to inherit" (lime), "+20% to the inventor" (cyan).

3. Marquee of real requests in quotes, separated by coral sparkles: "add cat stickers so I can send them to Mia", "dark mode", "add a speaking practice section", "I want a card with the Miami bus arrivals", "make everything bigger for my dad", "night mode", "I want to practise pronunciation", "let me change the background".

4. Stats: four cards with holographic gradient borders, big chrome numbers:
   - "< 1 s" to inherit a feature someone already invented
   - "0" model calls on inherit. Turn the AI off: every mod still runs
   - "20%" of every inherit goes to the person who asked first
   - "100%" refund, automatically, if a build fails verification

5. Stories. Eyebrow "Three asks. Three new features. Zero developers." H2 "YOUR USERS ALREADY KNOW WHAT TO BUILD." Sub "Everything below is real output from the live demo. Same engine, two apps, no app-specific code." Then three large cards, alternating text/phone sides. Each card: icon + small label, Unbounded title, the request in an indigo chat bubble, a paragraph, and three small badges.
   a) Messages · Leo & Mia. "STICKERS FOR TWO, IN ONE ASK." Bubble: "add cat stickers so I can send them to Mia". Body: MOD finds an original sticker pack, Keenable confirms its CC0 licence, and a sticker tray drops into Leo's composer, right where stickers belong. Leo's purchase includes a second seat, so Mia gets a gift banner and the same tray. The stickers arrive as real messages. Badges: Licence checked by Keenable · Gift seat for the other person · Placed by UI-pattern rules. Image: stickers.png
   b) Flashcards · Leo → Sam. "INVENT IT FOR 110. INHERIT IT FOR 30." Bubble: "add a speaking practice section". Body: MOD asks one question (which decks?) with real counts, then builds a Speaking tab with text-to-speech, the microphone and scoring. Later Sam, a stranger, asks "I want to practise pronunciation." MOD recognises the same feature: Sam inherits it instantly, and Leo earns credits. Badges: Clarifies only what matters · Same feature, different words · Creator gets 20%. Image: speaking.png
   c) Live data · Miami. "REAL-TIME DATA, ZERO BACKEND." Bubble: "I want a card with the Miami bus arrivals". Body: MOD researches a public transit feed and generates a live card. The module never touches the network itself: it asks the app, the app asks the engine, and the engine fetches only from approved HTTPS hosts. Refresh it, or drop it into the chat. Badges: Approved hosts only · Server-side fetch, no cookies · Share it into the chat. Image: bus.png

5b. Marketplace (after Stories). Eyebrow "The marketplace". H2 "THE APP STORE WHERE USERS WRITE THE APPS." ("USERS WRITE THE APPS." in holo). Chrome pill "Browse the marketplace" → https://modengine-production.up.railway.app/market. Text: Every feature anyone invents lands in a public registry the moment it passes verification. Browse what people asked for, see who made it and what it earned, and inherit it for a quarter of the price. Then the marketplace screenshot (market.png; market-mobile.png under 640 px) inside a browser-window frame with a holo border and a fake address pill "modengine-production.up.railway.app/market". Caption: "Live from the demo registry. Every card is a mod someone asked for." Then four small cards:
   - MADE BY USERS: Each listing shows who asked for it, which app it's for, and where it lives: a header button, a tab, the composer.
   - CREATORS GET PAID: Downloads and creator earnings are on every card. 20% of each inherit goes straight to the inventor.
   - GIFTS AND SPREAD: Sticker trays come with a seat for your friend, and a message sent with a mod offers "Get this feature" to whoever receives it.
   - CROSS-APP BY DESIGN: Themes work in any app with token roles: Flashcards' dark mode and Messages' pink dark come from one theme engine.

6. How it works. H2 "FROM A SENTENCE TO A SHIPPED FEATURE." Four numbered cards (01–04) with holo-gradient icon tiles:
   - PLAN: A planner that knows UI and HCI design, plus your app's own anatomy (its slots, data and actions), decides the route: a theme, a setting, content, or a brand-new module. Stickers go in the composer, never a tab.
   - RESEARCH: Keenable reads the real sources before a line is written: API docs, design guidelines, accessibility rules, asset licences. Every source is recorded on the module.
   - BUILD & VERIFY: An LLM writes one small module. It runs in an opaque-origin sandbox with no network, and reaches the app only through a bridge that checks every call against its manifest.
   - PAY & SPREAD: CREEM test-mode credits pay for the build, reversed automatically on failure. Then it's in the registry: the next person inherits it instantly, and the inventor gets 20%.
   Below, two wide cards:
   - Badge "AI OFF". "THE AI IS THE DEVELOPER, NOT THE PRODUCT." Inference is only used to invent. Installed modules are plain, sandboxed software: switch the AI off and every one of them keeps running.
   - Badge "ANY APP". "ONE HOST CARD. YOUR APP IS MODDABLE." An app describes its slots, data and actions once. The engine never names an app: Messages and Flashcards run on exactly the same pipeline.

7. Business model. Eyebrow "Business model, powered by CREEM". H2 "EVERY REUSE IS ALMOST PURE MARGIN." Text: AI features usually pay for inference on every single use. MOD pays for it once, when a feature is invented. After that it's ordinary software: an inherit costs roughly nothing to serve, so the bigger the registry gets, the cheaper features get for users and the more profitable each one is.
   Row 1 (2/3 + 1/3):
   - Holo-bordered card "Speaking practice, from the demo": tiles "Leo invents 110 credits · ≈ €1.10" and "Sam inherits 30 credits, instantly"; stacked bar "Where Sam's 30 credits go": Inventor 20% (coral), App developer 10% (cyan), MOD 70% (indigo) with legend and aria-label; line "One balanced CREEM transaction. Model calls for this inherit: zero."
   - Card "Credit packs · CREEM checkout": 1,000 credits €10; 3,000 credits €25. "Packs, not per-feature checkouts: CREEM's 3.9% + $0.40 per order drops to about 7.9% on a €10 pack and 5.5% on €25. Credits also make rebates and agent payments possible."
   Row 2 (three cards):
   - "Itemised quote, never set by an LLM": Generated UI module 60 · Declarative (theme, card, setting) 10 · Your app's data 20 · Keenable research 10 · Licensed or drawn artwork 10 · Mic / speech 20 · Live web data 20. "Inherit = 25% of invent. Adapt an existing mod = 50%."
   - "Unit economics (estimates)": Code invent ≈ $0.30–0.60 model + ≈ $0.03 research → priced 100–110 credits (≈ €1.00–1.10). Theme invent ≈ $0.02–0.05 → priced 20 credits. Inherit ≈ $0.00 inference → priced 5–30 credits, ~100% gross margin. Footnote: "From the spec's cost model, 1 credit = €0.01. Credits are CREEM test mode in the demo."
   - "Who pays, who earns": Users buy credit packs and spend them in any MOD app. Creators earn 20% of every inherit, so publishing pays. App developers earn 10% of every inherit inside their app. Next: SDK Pro for app teams and pay-per-call access for AI agents (roadmap).
   Then a full-width holo-gradient banner with dark text and a refresh icon: "THE FLYWHEEL: MORE MODS → MORE INHERITS → CHEAPER FEATURES → MORE USERS → MORE MODS."

7b. For developers (SDK). Eyebrow "For developers · the MOD SDK". H2 "MAKE YOUR APP MODDABLE." Text: Describe your app once with a host card: the slots you offer, the data a mod may read, the actions it may take. Wrap your app, render the slots. That's the whole integration. Your users build your backlog, and you earn 10% of every inherit in your app. Checklist:
   - Slots: header.actions, nav.tab, screen, inline.card, composer tray, settings.section, theme.tokens and more.
   - Data contracts: your DataProvider answers mod.data.get and enforces the scope the user picked.
   - Bridge: mod.data · mod.net · mod.host.act · mod.speech · mod.state · mod.ui, each checked against the manifest.
   - Sandbox: opaque-origin iframe with a no-network CSP. Generated code never runs in your app.
   - Themes: token-role CSS variables, so dark modes and fonts fit your app, with WCAG contrast fixed.
   Small note: Proof it's app-agnostic: the engine never names an app, and a made-up "Tunes" app was resolved correctly from its card alone.
   Right: a dark code window (three dots, label "host.ts · main.tsx"), horizontally scrollable on mobile, with this code:
   // 1. Describe your app once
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
   tabs.map((m) => <ModScreen install={m} />);

8. Built with. H2 "THE STACK BEHIND THE MAGIC." Three cards (text only, no third-party logos):
   - Keenable · Research: Reads API docs, design and accessibility guidance, and asset licences before anything is generated. Sources are stored with the module.
   - CREEM · Payments: Credits, debits before paid work, automatic reversal on failure, and the inherit split, all as balanced test-mode transactions.
   - Verda · Inference: Fast open-model inference for resolving requests and generating modules, alongside Claude.

9. Finale: big centred logo mark, H2 "INVENT ONCE." (chrome) / "INHERIT EVERYWHERE." (holo). Sub: "Three phones, two apps, one engine. Open the demo on a laptop and ask for something." Buttons: "Open the live demo" and "FrankPonce/mod" (GitHub). Then a "Team" row of pill cards with initials avatars: Frank Ponce, Builder, linking to https://github.com/FrankPonce (leave it easy to add more people).

10. Footer: small wordmark; "Built at NS27 Arctic Express Ground Hack · Keenable × CREEM track · 3 Dec 2026 · MIT licence".

## Rules
- Mobile-first. At 390 px wide nothing may overflow horizontally; the hero headline must fit (use clamp() for its size). Phones stack under the text on mobile.
- Accessibility: semantic landmarks, a skip link, visible focus rings (cyan), alt text on every screenshot, AA contrast for all text, colour never the only signal.
- Performance: no heavy libraries, lazy-load screenshots, one Google Font family.
- Use only the facts in this prompt. Don't invent metrics, customers, testimonials or logos.
- SEO/OG: title "MOD: Modules on Demand. Invent once, inherit everywhere."; description "Ask any app for a feature in plain words. MOD invents it, verifies it in a sandbox, and everyone after you inherits it instantly with zero AI calls."; OG image demo-shell.png.
```

## Assets to upload to Lovable

All in `apps/site/public/` (screenshots are real captures from the live demo):

| File | Use |
|---|---|
| `mod-wordmark-on-dark.svg` | Nav and footer logo |
| `favicon.svg` | Favicon and the finale mark |
| `shots/stickers.png` | Hero phone 1, story A |
| `shots/speaking.png` | Hero phone 2, story B |
| `shots/bus.png` | Story C |
| `shots/demo-shell.png` | OG image (three phones + MOD console) |
| `shots/market.png` / `shots/market-mobile.png` | Marketplace section (desktop / mobile) |

## Tips

- If Lovable hard-codes colours, follow up with: "Move every colour into CSS variables named like `--mod-bg`, `--mod-text`, `--brand-spark` and use them through the Tailwind theme."
- If the hero headline overflows on a phone: "At 390 px the H1 must fit; size it with clamp(1.85rem, 8.4vw, 4.6rem)."
- The reference build lives in `apps/site` in this repo (`npm run dev:site`), if you want to compare.
