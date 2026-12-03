# MOD — 3-minute pitch script (QR-first)

**Spoken: ~400 words** (≈2:45 at a calm pace, leaving room for the live builds). **The judges' phones are the demo.**

**Setup**
- Speaker: holds Leo's phone, opened from the Leo QR in phone mode (full screen) and mirrored to the screen. If mirroring fails, use the demo console at `/demo`.
- Screen: the deck at `/deck`, plus the console in a second tab showing Leo, Mia and Sam live.
- Before going on:
  - Reset the marketplace (console → Reset marketplace) and give Leo, **Mia** and Sam credits. Every judge who scans the Mia QR shares Mia's account, so one judge's inherit shows up on every judge's phone.
  - Pre-build Leo's cat stickers as insurance.
  - `/api/health` must show CREEM, Keenable and ElevenLabs green.
  - Test the venue Wi-Fi by scanning the Mia QR on a spare phone.

Lines in **bold** are the ones to land. Keep everything in brackets off the mic.

---

## 0:00–0:15 · Hook

> Every app you use is missing something you'd use every day. You can't build it, and the developer's backlog is ten thousand requests long. **So you wait. Forever.**
> **What if you could just ask the app?**

## 0:15–0:30 · The QR: judges become Mia

[Deck shows the **Mia** QR code, large.]

> Scan this. **You're now Mia**, in a real chat app, full screen on your own phone. I'm Leo.

[Leo sends "hi Mia 👋". It lands on every judge's phone.]

## 0:30–1:10 · Leo asks, MOD builds, Mia inherits

> Leo types: *"double-tap a message to send a heart."*
> MOD **understands interfaces**. A double-tap is a gesture on a message, a sticker belongs next to the composer, a game gets its own tab. **We taught it twenty-nine interaction patterns from HCI practice.**
> **Keenable** researches it. The engine builds it, tests it in a sandbox and installs it, and **CREEM** charges Leo 40 credits. **If it had failed, he'd have been refunded automatically.**

[Heart feature appears. Leo double-taps the judges' message.]

> Look at your phone: a heart. Now you type the same request.

[A judge types it. It installs instantly.]

> **No AI call, about a second.** You inherited it, and **Leo just earned 20% of what you paid.**

## 1:10–1:45 · Same engine, a game: DLC on autopilot

[Switch the screen to Sam's Mochi phone.]

> A totally different app, a virtual pet. Sam types: *"give Mochi a pirate outfit."*

[Live build, ~20 s.]

> MOD knows the pet's anatomy: where a hat sits, where an eyepatch goes, what layers under a shirt…

[Mochi appears in the outfit.]

> **The developers never made this. A player asked for it.** For a small studio, that's **DLC on autopilot**: skins, add-ons and mini-games, made by players, and **the studio earns on every one.**

## 1:45–2:15 · Why CREEM and Keenable are the core

> Every install is **one balanced CREEM transaction: 20% to the creator, 10% to the app developer** for a feature they never wrote. Credits are prepaid so micro-purchases survive card fees, and **checkout opens right inside the app.**
> **Keenable is the engine's eyes**: design guidance, live data, photos and art. And because features are saved, not regenerated, **the more people use MOD, the less AI it needs.**

## 2:15–2:45 · Market and novelty

> People spent **$167 billion on in-app purchases last year**, and games are close to **$190 billion**, with 1.6 billion paying players. Roblox pays its creators **over a billion dollars a year**, but only inside Roblox.
> App builders make new apps. Plugin stores need humans to write every plugin. **Nobody lets users add features to apps they already use, verified, with everyone paid.**
> For a developer it's a few lines of SDK. **Your users build your roadmap, and you get paid for it.**

## 2:45–3:00 · Close

[Deck shows all three QR codes: Leo, Mia and Mochi.]

> Keep your phone. Ask it for anything. **Every app, infinitely moddable. This is MOD.**

---

## Backup plans

| If… | Do |
|---|---|
| A live build takes longer than ~25 s | Keep talking over the progress bar. If it's still going at 1:40, switch to Leo's pre-built stickers and say "built an hour ago, same pipeline". |
| Judges' phones can't load the QR (venue Wi-Fi) | Don't wait. Say "keep it for after" and run the same beats on the console's Mia phone. The QR codes stay on the close slide. |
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
