# MOD — 3-minute pitch script (build-up → QR payoff)

**Spoken: ~380 words** (≈2:35 at a calm pace, leaving room for four live builds of 2–5 s each). One surprise after another, each bigger than the last, ending on the judges' own phones:
**a tiny feature → someone inherits it → a different app → "look like Instagram" → it's on YOUR phone.**

**Setup**
- Screen: the demo console (`/demo`) with Leo and Mia in Messages and Sam switched to **Mochi** (⇄ chip). Use the deck (`/deck`) only for the title, market and QR slides.
- Before going on:
  - Reset the marketplace and give Leo, Mia and Sam credits. Every judge who scans the Mia QR shares Mia's account.
  - Pre-build Leo's cat stickers as insurance.
  - `/api/health` must be green, with `lastError` null.
  - Scan the Mia QR once on a spare phone to test the venue Wi-Fi.
- **Rehearse once, then reset:** heart → Mia's same request shows *Get it* (inherit) → "make Mochi a cat" → "a pirate outfit" → "look like Instagram DMs". Don't pre-build any of them on the final run; the first build is the live moment.
- Say prices only as the quote shows them. Don't recite numbers from memory.

Lines in **bold** are the ones to land. Keep everything in brackets off the mic. *Italics* = what gets typed.

---

## 0:00–0:20 · Hook

> Every app you use is missing one thing you'd use every day. A dark mode. A button. A sticker.
> You can't build it. The developers have ten thousand requests ahead of yours.
> **So you wait. Forever.**
> We built the alternative: **you just ask the app.**

## 0:20–0:50 · Beat 1: a tiny feature, built live

[Console, Leo's phone. Tap ✨.]

> This is Leo, in a real chat app. *"Double-tap a message to send a heart."*

[The quote appears. Tap Build.]

> MOD reads the app like a designer would. **A double-tap is a gesture on a message, not a new screen,** and it knows twenty-nine patterns like that, from HCI practice.
> **CREEM** charges Leo before any work starts, and **refunds him automatically if the build fails.**

[Leo double-taps Mia's message. The heart pops on both phones.]

> Seconds, not a sprint.

## 0:50–1:10 · Beat 2: the economics click

> Now Mia wants it too.

[Mia types the same request. The sheet says *Get it*.]

> **No build. No AI. One second.** She inherited Leo's feature, **and Leo just got paid.** Twenty percent to the creator, ten to the app's developer, for a feature they never wrote. **One CREEM transaction.**

## 1:10–1:40 · Beat 3: a completely different app

[Sam's phone, Mochi.]

> Same engine, a virtual-pet game. *"Make Mochi a cat."*

[Mochi becomes a cat.]

> It changed what the pet **is**. *"Now a pirate outfit."*

[Hat, eyepatch and shirt appear, fitted to the new body.]

> …and that's what it **wears**. **The game never shipped any of this. A player asked for it.**
> For a small studio, this is **DLC on autopilot**: skins, add-ons and mini-games, made by players, and **the studio earns on every one.**

## 1:40–2:00 · Beat 4: the wow

[Back to Leo.]

> One more. *"Make the app look like Instagram DMs."*
> **Keenable** goes out and reads how Instagram is actually designed: its colours, its gradient, its shapes…

[Black background, blue-to-purple gradient bubbles.]

> …and maps it onto this app. **Nobody coded an Instagram theme.** Say WhatsApp, say Discord: same engine, different research.

## 2:00–2:35 · Why it matters

> People spent **$167 billion on in-app purchases last year**. Games are close to **$190 billion**. Roblox pays its creators **over a billion dollars a year**, but only inside Roblox.
> **MOD is a creator economy for every app, with features made on demand.** App builders make *new* apps. Plugin stores need a human to write every plugin. **Nobody lets you add features to the apps you already use, verified, with everyone paid.**
> And because features are saved, not regenerated, **the more people use MOD, the less AI it needs.** Our margins grow with every inherit.

## 2:35–3:00 · The payoff: it's on YOUR phone

[Deck: the QR slide.]

> You've watched it. **Now it's yours. Scan this: you're Mia.**

[Leo sends "hi Mia 👋" and it lands on every judge's phone. Leo double-taps a reply ❤️.]

> Ask it for anything. Out of credits? CREEM checkout opens right inside the app.
> **Invent once. Inherit everywhere. This is MOD.**

---

## Backup plans

| If… | Do |
|---|---|
| A live build takes longer than ~25 s | Keep talking over the progress bar. If it's still going at 1:40, switch to Leo's pre-built stickers and say "built an hour ago, same pipeline". |
| Judges' phones can't load the QR (venue Wi-Fi) | Leave the QR slide up for Q&A and send "hi Mia" to the console's Mia phone instead. The payoff still lands on screen. |
| The Instagram look comes out in light mode instead of dark | Both are real Instagram DM modes. Say "Instagram's light mode" and move on, or tap the moon to switch. |
| The network or LLM is slow | Inherit still works without AI. Lean on Mia's inherit and the QR moment. |
| A judge asks "was this pre-built?" | Ask them to name a variant ("make the stickers dogs") and run a refine live. Show the build timestamp and digest in the console. |

## Q&A cheat sheet (one breath each)

- **Security:** generated code runs in a sandboxed iframe with no origin of its own. Every bridge call is checked against the mod's manifest. Network access is limited to the hosts each mod is allowed to call. Garments are whitelisted SVG shapes only.
- **Why not just ChatGPT?** It regenerates every time and its output belongs to nobody. MOD saves a verified artifact once, reuses it across users and apps, and pays its creator.
- **What does an app need to integrate?** A host card that describes its anatomy, slots, data and actions. The engine itself has no app-specific code. Mochi was added as a third app with zero engine changes beyond one generic field.
- **CREEM specifics:** debit before any paid work, a linked reversal on failure, one balanced transaction per inherit with the split, multi-seat gifts, and a top-up checkout verified idempotently. Test mode today.
- **Keenable specifics:** search, structured fetch and image search, used for research, design guidance, live data sources, stickers and background photos.
- **Speech:** ElevenLabs voices and speech recognition through the engine. The API key never reaches the browser.
- **Revenue:** MOD's share of each invent and inherit, plus credit packs. Inherits have near-zero marginal cost.

## Numbers used (sources)

- $167 B global in-app purchase spending in 2025; non-game apps $85.6 B vs games $81.8 B. Source: [Sensor Tower, State of Mobile 2026](https://sensortower.com/press/press-release-boosted-by-gen-ai-services-consumers-spent-more-money-in-apps-than-games-for-first-time).
- Roblox creator payouts above $1 B a year (≈ $1.5 B in fiscal 2025, per [Icon Era, citing Roblox filings](https://icon-era.com/statistics/roblox-in-game-cosmetics-revenue)). Check Roblox's own 10-K before quoting an exact figure.
- Games: ~$188.8 B in 2025 (+3.4% YoY), 1.6 B paying players, forecast ~$206.5 B by 2028. Source: [Newzoo Global Games Market Report 2025, via GamesMarket](https://www.gamesmarket.global/newzoo-report-global-gaming-revenue-is-expected-to-reach-dollar1888-billion-in-2025-with-growth-set-to-continue-f4d9c4b86e8410e860dcca74905b3197/). A later revision of $201.6 B appears only in [one secondary source](https://www.shanethegamer.com/research/global-games-market/), so stick with "close to $190 B".
- Fortnite creators keep ~74% of in-game item sales from Dec 2025. Source: [GameSpot](https://www.gamespot.com/articles/fortnite-creators-will-soon-be-able-to-sell-in-game-items-pay-for-visibility/1100-6534859/).
