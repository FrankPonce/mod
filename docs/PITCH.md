# MOD — 3-minute pitch script (build-up → QR payoff)

**Spoken: ~410 words** (≈2:45 at a calm pace). The arc runs one surprise after another, each bigger than the last, and the judges' own phones are the finale:
**tiny feature → someone inherits it → a whole different app → "look like Instagram" → it's on YOUR phone.**

**Setup**
- Screen: the demo console (`/demo`) showing Leo and Mia in Messages and Sam in Mochi. The deck (`/deck`) is only for the title, market and QR slides.
- Before going on:
  - Reset the marketplace and give Leo, Mia and Sam credits. Everyone who scans the Mia QR later shares Mia's account.
  - Pre-build Leo's cat stickers as insurance.
  - `/api/health` must be green, with `lastError` null.
  - Scan the Mia QR once on a spare phone to test the venue Wi-Fi.
  - Don't pre-build the Instagram look or the Mochi outfit. Their first build is the live moment.

Lines in **bold** are the ones to land. Keep everything in brackets off the mic.

---

## 0:00–0:20 · Hook: the problem everyone has felt

> Think of an app you use every day. There's one thing you wish it did. A dark mode. A button. A sticker.
> You can't build it. The developers have ten thousand requests ahead of yours. **So you wait. Forever.**
> We asked a simple question: **what if you could just ask the app?**

## 0:20–0:55 · Beat 1: a tiny feature, built live

[Console. Leo's phone.]

> This is Leo, in a real chat app. He types: *"double-tap a message to send a heart."*

[Quote appears → Build.]

> MOD understands interfaces. **It knows a double-tap is a gesture on a message, not a new screen.** We taught it twenty-nine interaction patterns from HCI practice.
> It builds the feature, checks it, and installs it. **CREEM** charged Leo 40 credits up front, and **refunds him automatically if anything fails.**

[Leo double-taps; the heart lands on Mia's phone.]

## 0:55–1:15 · Beat 2: the economics click

> Now Mia wants the same thing.

[Mia asks → instant.]

> **One second. No AI.** She inherited it, and **Leo just earned 20% of what she paid.** The app's developer earned 10%, for a feature they never wrote. That's one CREEM transaction.

## 1:15–1:45 · Beat 3: same engine, a totally different app

[Switch to Sam's Mochi phone.]

> Same engine, a virtual pet game. Sam types: *"make Mochi a cat… in a pirate outfit."*

[Two quick builds, about 5 s each.]

> MOD knows the pet's anatomy: what the pet *is* versus what it *wears*.

[Mochi becomes a cat, then the hat, eyepatch and shirt appear.]

> **The game never shipped any of this. A player asked for it.** For small studios that's **DLC on autopilot**: skins, add-ons and mini-games, made by players, and the studio earns on every one.

## 1:45–2:05 · Beat 4: the wow

[Back to Leo.]

> One more. Leo types: *"make the app look like Instagram DMs."*
> **Keenable** goes and reads how Instagram is designed: its colours, its gradient, its shapes…

[The look applies: black background, blue-to-purple gradient bubbles.]

> …and maps it onto this app. **Nobody coded an Instagram theme.** Say WhatsApp or Discord and it does the same.

## 2:05–2:35 · Why it matters: market and novelty

> People spent **$167 billion on in-app purchases last year**. Games alone are close to **$190 billion**, with 1.6 billion paying players. Roblox pays its creators **over a billion dollars a year**, but only inside Roblox.
> **MOD is a creator economy for every app, where the features are made on demand.** App builders make new apps. Plugin stores need humans to write every plugin. **Nobody lets you add features to the apps you already use, verified, with everyone paid.**
> And because features are saved, not regenerated, **the more people use MOD, the less AI it needs.**

## 2:35–3:00 · The payoff: it's on YOUR phone

[Deck: the QR slide (Leo, Mia, Mochi).]

> You've watched it. Now it's yours. **Scan this: you're Mia.** Full screen, on your own phone.

[Leo sends "hi Mia 👋" and it lands on the judges' phones. Leo double-taps their reply ❤️.]

> Ask it for anything. Run out of credits, and CREEM checkout opens right inside the app.
> **Every app, infinitely moddable. This is MOD.**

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
