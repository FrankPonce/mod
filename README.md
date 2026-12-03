# MOD: Modules on Demand

**Invent once. Inherit everywhere.**

You ask an app for a feature it doesn't have, in plain words. If someone already built that feature, you get it in under a second. If nobody has, MOD:

1. researches what it needs with **Keenable** (API docs, licences),
2. writes a small module with an LLM (Verda or Claude),
3. checks it and runs it in a sandbox,
4. charges **CREEM** credits (refunded automatically if the build fails),
5. installs it live, with no reload.

Everyone who asks after you inherits your module, and you earn a share of what they pay.

Built at the NS27 Arctic Express Ground Hack (Main track: Keenable × CREEM), 3 December 2026.

**Live demo:** https://modengine-production.up.railway.app/demo

## What the demo shows

Three phones side by side: Leo and Mia chat in **Purr** (a messaging app), and Sam studies with **Palabra** (Spanish flashcards).

| Leo asks | What happens |
|---|---|
| "dark mode" | Keenable reads Material + WCAG guidance, a palette is generated with contrast checked, and a moon toggle appears in the header. Mia then gets the same mode by inheriting it, with no AI call. |
| "add cat stickers so I can send them to Mia" | MOD finds the original *Gatos* sticker pack, Keenable checks its CC0 licence, and the LLM writes a sticker tray. Leo's composer gets a sticker button, and Mia gets it too because Leo's purchase included a second seat. Stickers arrive as real messages. |
| "add a speaking practice section" (in Palabra) | MOD asks *which decks?* with real counts, then builds a Speaking tab with text-to-speech, the microphone and scoring. When Sam later asks "I want to practise pronunciation", MOD recognises it as the same feature and Sam inherits it for 30 credits instead of 110. |

## How it works (one paragraph)

Each app describes itself to MOD with a **host card**: the slots it offers (header button, composer tray, nav tab…), its data and the actions a mod may perform. The engine is app-agnostic. A request is resolved into a structured decision; a **UI pattern library** decides where the feature belongs (stickers go in a composer tray, never a tab) and pricing is fixed by rule. Generated modules are HTML fragments that run in an opaque-origin sandboxed iframe with a no-network CSP. They reach the app only through a small `window.mod` bridge, and the app checks every call against the module's manifest.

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
