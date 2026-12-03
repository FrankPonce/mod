# MOD — 3-minute pitch script (bold cut)

**Spoken: ~460 words** (≈2:50 at a brisk ~165 wpm; the builds take 2–5 s each and you talk over them). The arc: **every era of software moved power to the user → the agentic web is why the last wall falls now → watch it fall, three times → it's on YOUR phone.**

**How to read it:** WORDS IN CAPS = hit them hard. **Bold** = a line that must land. *Italics* = what gets typed. Keep everything in [brackets] off the mic. Short sentences, then a beat of silence.

**Setup**
- Screen: the demo console (`/demo`) with Leo and Mia in Messages and Sam switched to **Mochi** (⇄ chip). Use the deck (`/deck`) only for the title, market and QR slides.
- Before going on:
  - Reset the marketplace and give Leo, Mia and Sam credits. Every judge who scans the Mia QR shares Mia's account.
  - Pre-build Leo's cat stickers as insurance.
  - `/api/health` must be green, with `lastError` null.
  - Scan the Mia QR once on a spare phone to test the venue Wi-Fi.
- **Rehearse once, then reset:** heart → Mia's same request shows *Get it* → "make Mochi a cat" → "now a pirate outfit" → "look like Instagram DMs". Don't pre-build them on the final run.
- Say prices only as the quote shows them.

---

## 0:00–0:35 · Hook: the last wall, and why now

> In 2007, the iPhone launched with NO App Store. Steve Jobs said you didn't NEED one.
> A year later, there was one. It became a TRILLION-dollar economy.
> [beat]
> Every era of software moved power one step closer to YOU. First you bought software in a box. Then it updated itself. Then you picked apps from a store.
> But one thing never changed: **you still can't change the app ITSELF.**
> **That's the last wall. Today, it falls.**
> Why now? The web just went AGENTIC. But today's agents book a table, or LOOK something up. **Why stop there, when we ALL know how well AI can CODE?**
> **In MOD, AI isn't the PRODUCT. AI is the DEVELOPER.**
> It doesn't fetch you an answer. **It writes you a FEATURE**, inside the app you already use. Keenable is its EYES on the web. CREEM is its WALLET.

## 0:35–0:55 · Beat 1: a feature, born in seconds

[Console, Leo's phone. Tap ✨.]

> Leo is in a real chat app. He types: *"Double-tap a message to send a heart."*

[The quote appears. Tap Build.]

> And it doesn't just code. It UNDERSTANDS interfaces: **a double-tap is a GESTURE, not a new screen.** Twenty-nine patterns like that, straight from HCI.
> **CREEM** charges Leo BEFORE anything runs, and refunds AUTOMATICALLY if it fails.

[Leo double-taps. The heart pops on both phones.]

> **Not a sprint. Not a roadmap. SECONDS.**

## 0:55–1:15 · Beat 2: the money moment

> Mia wants it too.

[Mia types the same request. The sheet says *Get it*.]

> **No build. No AI. ONE second.** She inherited Leo's feature, **and Leo just got PAID.**
> Twenty percent to the creator. Ten percent to the app's developer, for a feature they NEVER wrote. **ONE CREEM transaction.**

## 1:15–1:45 · Beat 3: any app, even a game

[Sam's phone, Mochi.]

> Same engine, a TOTALLY different app: a virtual pet. *"Make Mochi a cat."*

[Mochi becomes a cat.]

> It changed what the pet IS. *"Now a pirate outfit."*

[Hat, eyepatch and shirt appear, fitted to the new body.]

> And that's what it WEARS. **The game NEVER shipped this. A PLAYER asked for it.**
> **For every small studio, that's DLC on AUTOPILOT**: skins, add-ons, mini-games, made by players, and **the studio earns on EVERY one.**

## 1:45–2:05 · Beat 4: the wow

[Back to Leo.]

> One more. *"Make the app look like Instagram DMs."*
> **Keenable** goes and READS how Instagram is actually designed…

[Black background, blue-to-purple gradient bubbles.]

> …and rebuilds this app in its image. **NOBODY coded an Instagram theme.** Say WhatsApp, say Discord: **same engine, different research.**

## 2:05–2:35 · Why this is huge

> **$167 BILLION** spent in apps last year. Games alone, close to **$190 BILLION.** Roblox pays its creators **over a BILLION dollars a year**, and that's ONE app.
> **MOD is that creator economy for EVERY app.** Software isn't shipped once anymore. **It's GROWN, by the people who use it.**
> Plugin stores need a HUMAN to write every plugin. **NOBODY lets you change the apps you ALREADY use, verified, with everyone paid. Until now.**
> And features are SAVED, not regenerated: **the more people use MOD, the LESS AI it needs.**

## 2:35–3:00 · The payoff: it's on YOUR phone

[Deck: the QR slide.]

> You've watched it. **Now it's YOURS.** Scan this. **You're Mia.**

[Leo sends "hi Mia 👋" and it lands on every judge's phone. Leo double-taps a reply ❤️.]

> Ask it for ANYTHING. **The App Store let you CHOOSE your apps. MOD lets you SHAPE them.**
> **Invent ONCE. Inherit EVERYWHERE. This is MOD.**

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
- iPhone launched June 2007 without third-party native apps; at WWDC 2007 Steve Jobs pitched web apps instead. The App Store opened in July 2008.
- "Trillion-dollar economy": Apple's App Store ecosystem facilitated about $1.1 trillion in billings and sales in 2022 (Analysis Group study commissioned by Apple, published May 2023). Say "trillion-dollar economy", not an exact figure.
