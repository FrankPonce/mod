# MOD demo video: script + storyboard

**Length:** exactly 2:00 · **Format:** 1920×1080, 30 fps
**Voice:** a confident American announcer with a grin: late-90s/Y2K launch-event energy (a keynote reveal crossed with a TV promo), clean and controlled, never cheesy. Short, punchy lines. Big claims, each backed by something real on screen.
**Look: "Y2K chrome, sleek."** Midnight-indigo background (`#0b0a24`) with drifting holographic blobs (indigo `#4f46e5`, hot pink `#ec4899`, cyan `#22d3ee`), a retro perspective grid, liquid-chrome type with pink/cyan offset, four-point sparkles ✦ on every reveal, glossy glass cards, faint scanlines. Iridescent chrome 3D phones showing the **real** screens captured from the live demo.
**Audio:** ElevenLabs VO, voice "Liam" on eleven_v3 with performance tags like [excited] in `motion/vo-lines.json` (`audio/vo/NN-<beat>.mp3`, one file per beat, placed at the beat start) over an upbeat Y2K electro-pop bed (`audio/music.mp3`), ducked under the voice.

Files: captures in `capture/`, motion scene in `motion/` (timing in `motion/timeline.json`), renders in `out/`.

---

## Beat sheet (voiceover with timings)

| # | Time | Voiceover (VO) | On screen |
|---|---|---|---|
| 1 Hook | 0:00–0:05 | "The new era of app development is here." | Flash + chrome type slams in word by word: **THE NEW ERA / OF APP DEVELOPMENT / IS HERE.** Sparkle burst. |
| 2 Problem | 0:05–0:10 | "Every app has features nobody ever builds. Now you just… ask." | Chrome phone drops in spinning. Leo's chat; the ask sheet: *"add cat stickers so I can send them to Mia"*. **JUST ASK.** |
| 3 Title | 0:10–0:15 | "This is MOD. Modules on Demand. Apps that grow new features while you use them." | Phone whips away; the MOD wordmark (`docs/brand/mod-wordmark-on-dark.svg`, coral module tile snaps in), holographic *MODULES ON DEMAND*. |
| 4 Invent | 0:15–0:33 | "Leo wants cat stickers. Nobody's built them, so MOD does. It plans the feature, finds a properly licensed sticker pack, writes the code, checks it, and installs it live. No update. No app store. Eleven seconds. And Mia gets a gift seat, so Leo's cat lands on her phone for real." | **✦ INVENTED LIVE** · quote *Build · 100 credits* · real build screens with a chrome timer counting to **11.2 s** · tray opens · Mia's phone slides in with the gift banner and the sticker. |
| 5 Inherit | 0:33–0:51 | "Now the magic. Leo opens a totally different app and asks to practise pronunciation. A stranger, Sam, already invented that. So Leo inherits it in under a second. Zero AI calls. Thirty credits, not a hundred and ten. And Sam gets paid." | Phone spins into Palabra: *"Already invented by sam. Install instantly, no AI needed."* **30** vs ~~110~~ · **0 AI CALLS** · Sam's Speaking tab · pill **💸 +20% → Sam**. |
| 6 Anything + Mochi | 0:51–1:07 | "Live bus times? Done. And game devs? They don't even build the cosmetics anymore. Players ask for a pirate outfit, and MOD draws it to fit. Want a mini-game? Boom, new tab. And the creator earns every time someone inherits it." | Bus card (*29 min · Route 103*), then **Mochi**, the virtual-pet game: the pirate-outfit quote → Mochi wearing the tricorn hat, eyepatch and striped shirt MOD drew, in the Wardrobe → the new **Whack-a-Mole** tab mid-round. Chrome **PLAYERS DESIGN THE COSMETICS.** Badges: *Drawn by MOD to fit Mochi* · *New tab: Whack-a-Mole* · *Creator earns on every inherit*. |
| 7 How | 1:07–1:21 | "Under the hood: a planner that knows UI design and each app's anatomy. Keenable research for sources and licences. A locked sandbox for the code. And CREEM for the money, with automatic refunds." | **UNDER THE HOOD**: four glass cards (badges: *Any app joins with one host card* · *Failed build = auto refund*) **Planner → Keenable → Sandbox → CREEM**, a glowing dot races through them. |
| 8 Economy | 1:21–1:48 | "Here's why this changes the business of software. Meet the MOD Marketplace: the app store where users write the apps. Every feature is invented once and sold forever. Every inherit splits itself: twenty percent to the inventor, ten to the app developer. Zero AI per inherit means almost pure margin. And every app that joins makes every feature worth more." | The live **MOD Marketplace** flies in as a tilted 3D glass panel (cat sticker tray, Send location, Speaking, Pink Dark… with inherit prices and creator earnings). Chrome **INVENTED ONCE. SOLD FOREVER.** / *The app store where users write the apps.* Split bar **20% inventor · 10% app developer · 70% MOD**. **~100% MARGIN · 0 AI PER INHERIT**. Then a network graphic: app icons join the ring and every node lights up, **EVERY APP THAT JOINS MAKES EVERY FEATURE WORTH MORE.** |
| 9 Claim | 1:48–1:55 | "Switch the AI off, and every module keeps working. The AI is the developer, not the product." | Three phones rise (Leo stickers, Mia pink, Sam Speaking). **THE AI IS THE DEVELOPER. NOT THE PRODUCT.** |
| 10 Close | 1:55–2:00 | "MOD. Invent once. Inherit everywhere." | Chrome **MOD** · **Invent once. Inherit everywhere.** · `modengine-production.up.railway.app/demo` · *NS27 Arctic Express · Keenable × CREEM*. |

≈ 280 words; at ~160 wpm that's ~1:45 of speech inside the fixed 2:00.

---

## Shot list

| Shot | Source | Time | Camera / motion |
|---|---|---|---|
| S1 Hook type | motion only | 0:00 | Words slam in (scale 2.2 → 1) with white flash per word. |
| S2 Leo + ask | `capture/leo-chat.png` → `leo-ask.png` | 0:05 | Phone falls in from above with a 1-turn spin, settles at 15° yaw. |
| S3 Title | motion only | 0:10 | Phone yaws away to the right; logo scales in; sparkle burst. |
| S4 Invent | `leo-quote.png`, `leo-building-00…13.png`, `leo-tray.png`, `mia-gift.png`, `leo-sent.png`, `mia-sticker.png` | 0:14 | Timer driven by the build frames; Mia's phone slides in at the tray. |
| S5 Inherit | `leo-palabra-ask.png`, `leo-palabra-quote.png`, `sam-speaking.png` | 0:33 | Full 360° spin to change app; push-in on the quote; Sam's phone slides in. |
| S6 Anything + Mochi | `bus.png`, `pet-pirate-quote.png`, `pet-wardrobe.png`, `pet-mole-play.png` | 0:51 | Leo's bus phone, then it drops out and the Mochi phone slides in; a 360° spin swaps to Whack-a-Mole. |
| S7 How | motion only | 1:07 | Phones drop out; cards + travelling dot. |
| S8 Economy | `market.png` | 1:21 | Marketplace panel flies in tilted, slow drift; split bar fills. |
| S9 Claim | `leo-sent.png`, `dark-on.png`, `sam-speaking.png` | 1:48 | Three phones rise in a row: stickers, **real dark mode** (built live for Mia in 1.4 s), Speaking. |
| S10 Close | motion only | 1:55 | Phones fall; logo, line, URL; sparkle. |

## Why it's novel (talking points the edit should land)

- **Not an app builder, not a chatbot:** existing apps grow features *in place*, while you use them, with no release cycle.
- **Registry-first:** the second person never pays for AI again. Inference cost is paid once per feature, not once per user.
- **Features travel:** across people (gift seats), across apps (a dark mode recipe fits any app with the token contract), and through the Marketplace.
- **Two-sided money:** inventors and app developers earn on every inherit, so users are motivated to invent and developers to join.
- **Network effect:** each new app that adds a host card widens the market for every existing feature.

## Claims and their proof (keep these honest)

| Claim in VO | Backed by |
|---|---|
| "Eleven seconds" | Measured live on 3 Dec: quote in 4.9 s, sticker tray installed 11.2 s after Build (`capture/capture-log.txt`). |
| "Under a second, zero AI calls" | Inherit = registry lookup + one CREEM transaction; the quote itself says "no AI needed". |
| "Players ask for a pirate outfit, MOD draws it" | Live capture 3 Dec: "give mochi a pirate outfit…" → Build · 40 credits → three drawn wearables worn in the Wardrobe; "add a whack-a-mole mini game that pays coins" → Build · 80 credits, new tab after 8.2 s. |
| "Thirty, not a hundred and ten" | Deterministic pricing (`quoteFor`); captured quote shows *Install · 30 credits*. |
| "20 % inventor, 10 % app developer" | `inheritSplit`: 30 credits → creator 6, host dev 3, house 21 (`packages/contract/src/pricing.test.ts`). |
| "Almost pure margin" | Inherits make no model calls; the only cost is the CREEM transaction. |
| "Properly licensed" | Keenable licence check (CC0 *Gatos* pack). |
| "Automatic refunds" | CREEM debit before build, linked reverse on failure. |
| "MOD Marketplace" | Live at `/market` (commit 27ad541). |

Everything on screen is a capture of the live demo using CREEM **test mode** credits.
