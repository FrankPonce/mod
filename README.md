# MOD: Modules on Demand

**Invent once. Inherit everywhere.**

You ask an app for a feature it doesn't have, in plain words. If someone already built it, you get it in about a second, with no AI call. If nobody has, MOD:

1. **plans** it like a UI designer: what kind of thing it is (toggle, attachment, tab, card, gesture, content…) and where it belongs in *this* app,
2. **researches** it with **Keenable**: design guidance, live data sources, photos and artwork,
3. **builds** it with an LLM (Verda models, Claude as fallback): a sandboxed module, app content (flashcards, clothes for a pet), a setting or a theme,
4. **checks** it (static verifier + a live render check for mods that use real data),
5. **charges CREEM** credits up front (refunded automatically if the build fails) and installs it live, with no reload.

Everyone who asks after you **inherits** it: the creator earns 20% and the app developer 10% of every inherit, in one balanced CREEM transaction.

Built at the NS27 Arctic Express Ground Hack (Main track: Keenable × CREEM), 3 December 2026.

[![MOD promo video (2:00), click to play](apps/site/public/video/mod-promo-poster.jpg)](https://modengine-production.up.railway.app/site/video/mod-promo.mp4)

▶ **[Watch the 2-minute promo](https://modengine-production.up.railway.app/site/video/mod-promo.mp4)** ([file in the repo](apps/site/public/video/mod-promo.mp4) · [how it was made](video/README.md)) · **[Pitch deck](https://modengine-production.up.railway.app/deck/)** ([source](apps/deck)) · **[Landing site](https://modengine-production.up.railway.app/)** ([source](apps/site)) · **[Pitch script](docs/PITCH.md)**

| | |
|---|---|
| **Demo console** (3 live phones) | https://modengine-production.up.railway.app/demo |
| **On your phone** (full screen, scan or open) | Leo: [/purr?as=leo&qr=1](https://modengine-production.up.railway.app/purr?as=leo&qr=1) · Mia: [/purr?as=mia&qr=1](https://modengine-production.up.railway.app/purr?as=mia&qr=1) · Mochi: [/pet?as=sam&qr=1](https://modengine-production.up.railway.app/pet?as=sam&qr=1) |
| **Marketplace** (every mod, creators, installs) | https://modengine-production.up.railway.app/market |
| **Landing site · pitch deck** | https://modengine-production.up.railway.app/ · [/deck](https://modengine-production.up.railway.app/deck/) |
| **Pitch script** | [docs/PITCH.md](docs/PITCH.md) |

## Three apps, one engine

- **Messages** (`/purr`): a chat app. Try *"double-tap a message to send a heart"*, *"add cat stickers so I can send them to Mia"*, *"a button to send my location"*, *"dark mode with orange accents and a field of flowers as background"*, *"a card with the next Miami bus"*.
- **Flashcards** (`/palabra`): Spanish vocabulary with natural speech (ElevenLabs). Try *"a deck about vehicles"*, then *"add 4 more cards to it"*; *"add a speaking practice section"*.
- **Mochi** (`/pet`): a virtual-pet game. Try *"a pirate outfit"* (hat, eyepatch and shirt drawn to fit the pet), *"make Mochi a cat"* (redraws the pet itself), *"beach background"* (becomes its room), *"add a whack-a-mole game that pays coins"* (a new tab). For game studios this is DLC on autopilot: players make the skins, add-ons and mini-games, and the studio earns on every one.

Every app joins MOD by describing itself in a **host card** (its parts, slots, data, actions and settings). The engine contains no app-specific code: Mochi was added as a third app without engine changes beyond generic fields.

## Try it

1. Open **/demo** on a laptop: Leo and Mia in Messages, Sam in Flashcards (the ⇄ chip switches any phone to another app; 📱 QR opens that phone on your own phone).
2. On **Leo's** phone tap ✨, type *"add cat stickers so I can send them to Mia"* → **Build**. A sticker button appears by the composer and Mia gets a gifted seat.
3. On **Mia's** phone ask for the same thing: it's **inherited** (no AI) and Leo's earnings tick up.
4. Out of credits? **Top up** buys a CREEM credit pack (test card 4111 1111 1111 1111). In phone mode the checkout opens inside the app.

Credits are CREEM **test mode**. To start over, use **Reset marketplace** in the console or `npm run demo:reset -- --live` (needs the admin token).

## How it works (one paragraph)

The planner (one LLM call) reads the app's host card and a design curriculum (29 HCI interaction archetypes, a component library, a design glossary and placement principles) and routes each request to the right surface: **appearance** (theme tokens, background photos via Keenable), **setting** (a declared switch, e.g. double-tap reaction), **content** (the app's own items, e.g. a deck, wardrobe clothes or a pet body drawn in the app's frame), **module** (generated UI in a slot), or **refine** (edit something you already have, with lineage). Generated modules are HTML fragments in an opaque-origin sandboxed iframe with a strict CSP. They reach the app only through a small `window.mod` bridge (data, actions, assets, speech, geolocation, and network via an engine proxy limited to each mod's allowlisted hosts), and the app checks every call against the module's manifest. Generated SVG (clothes, pet bodies) passes a whitelist sanitizer.

## Goals

1. **Invent once, inherit everywhere.** A feature built for one person becomes instantly available to everyone, in any app that offers the right slots.
2. **Understand interfaces.** Place features the way a designer would: toggles in the header, attachments by the composer, games as tabs, content inside the app.
3. **Safe by construction.** Sandbox, manifest-gated bridge, allowlisted network, sanitized artwork.
4. **Fair, visible money.** Deterministic prices, automatic refunds, creators and app developers paid on every inherit (CREEM).
5. **Grounded, not guessed.** Keenable research and curated UI conventions shape what gets built.
6. **Any app can join** with one host card: no engine changes.

## Roadmap

<!-- roadmap:start (generated by scripts/roadmap.mjs from GitHub issues; edit the issues, not this block) -->
_Live from [GitHub issues](https://github.com/FrankPonce/mod/issues): 8 open, 10 done. Updated automatically when issues change._

### 🔥 Now (P0: before the 18:00 submission)
- [ ] [Verify speaking practice with a real microphone in Chrome](https://github.com/FrankPonce/mod/issues/3) · 🙋 needs a human
- [ ] [Pitch run-through on the live demo (script + timings)](https://github.com/FrankPonce/mod/issues/4)

### ⏭️ Next (P1)
- [ ] [Judge mode: QR guest phones](https://github.com/FrankPonce/mod/issues/6)
- [ ] [Submission site / landing page](https://github.com/FrankPonce/mod/issues/7)
- [ ] [Demo video (≤ 2 min)](https://github.com/FrankPonce/mod/issues/8) · 🙋 needs a human
- [ ] [Repo e2e smoke test (Playwright) for the three stories](https://github.com/FrankPonce/mod/issues/9)

### 🌱 Later (P2)
- [ ] [Use a real Anthropic API key for codegen](https://github.com/FrankPonce/mod/issues/10) · 🙋 needs a human
- [ ] [MCP Apps runtime instead of the srcdoc sandbox](https://github.com/FrankPonce/mod/issues/11)

### ✅ Done
- [x] [Rate-limit asks and builds on the public URL](https://github.com/FrankPonce/mod/issues/1) · 🔨 in progress (FrankPonce)
- [x] [Make the repo public before submission](https://github.com/FrankPonce/mod/issues/2)
- [x] [CREEM top-up checkout + webhook](https://github.com/FrankPonce/mod/issues/5)
- [x] [Dark mode: invent + inherit with Keenable-backed palette](https://github.com/FrankPonce/mod/issues/12)
- [x] [App-agnostic engine: HostCard registration + clarify questions](https://github.com/FrankPonce/mod/issues/13)
- [x] [Generated UI mods: codegen, verifier, sandboxed runtime, bridge](https://github.com/FrankPonce/mod/issues/14)
- [x] [Cat stickers: messaging, asset packs, host actions, gift seats](https://github.com/FrankPonce/mod/issues/15)
- [x] [UI pattern library for placement + interaction rules](https://github.com/FrankPonce/mod/issues/16)
- [x] [Demo reset + Railway deployment](https://github.com/FrankPonce/mod/issues/17)
- [x] [Background menu request becomes a static dark theme](https://github.com/FrankPonce/mod/issues/18) · 🔨 in progress (FrankPonce)
<!-- roadmap:end -->

Working on MOD (person or agent)? Read [AGENTS.md → Working together](AGENTS.md#working-together) first.

## Run locally

Needs Node 22.12+.

```bash
npm install
cp .env.example .env.local   # add your keys (never commit this file)
npm run setup:creem          # one time: CREEM sandbox products + demo accounts
npm run dev                  # engine on :4000, apps on :5173
```

Then open http://localhost:5173/demo.

Useful commands:

| Command | What it does |
|---|---|
| `npm run demo:reset` (add `-- --live` for the public demo) | New demo epoch: Leo/Mia/Sam back to 150/50/100 credits, demo-made mods archived, phones reload |
| `npm test` · `npm run typecheck` · `npm run lint:colors` | Checks (run them before committing) |
| `npx tsx scripts/try-codegen.ts "<request>" <app>` | Generates a module without charging or publishing; writes `data/try/*.html` |

## Repository layout

```
packages/contract   Shared Zod schemas: host cards, manifests, events, pricing
packages/kit        Module runtime: sandbox document, kit CSS, window.mod bridge, static checks
packages/sdk        Theme engine (dark palettes with WCAG contrast fixes)
apps/engine         API + SSE + pipeline: resolver, patterns, manufacture, registry, CREEM/Keenable/LLM adapters
apps/hosts          Demo apps (Purr, Palabra), the MOD host layer, the 3-phone demo shell
scripts/            CREEM setup, demo reset, sticker pack generator, codegen dry run
docs/SPEC.md        Full design spec
```

For a detailed tour of the code and what's done and what isn't, see [AGENTS.md](AGENTS.md).

## Licence

MIT. The *Gatos* stickers are original and CC0. Third-party attributions are in [LICENSES.md](LICENSES.md).
