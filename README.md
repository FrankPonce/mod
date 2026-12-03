# MOD — Modules on Demand

**Invent once. Inherit everywhere.** Ask an app for a feature it doesn't have. If someone already built it, you inherit it in under a second. If not, MOD researches what it needs with **Keenable**, manufactures a verified module with Claude, charges **CREEM** credits (reversed automatically if it fails), and installs it live, with no reload. Everyone after you inherits it, and you earn credits.

> The AI is the developer, not the product.

Built at the NS27 Arctic Express Ground Hack (Main track: Keenable × CREEM), 3 December 2026.

## Status
Work in progress during the hackathon. The full spec is in [`docs/SPEC.md`](docs/SPEC.md).

## Layout
```
packages/contract   Zod schemas + types shared by everything
packages/kit        MOD UI kit (token-styled React primitives)
packages/sdk        Host SDK: slots, placeholders, module runtime, capabilities
apps/engine         MOD Cloud Engine (Hono, node:sqlite): resolver, registry, pipeline, CREEM, Keenable
apps/hosts          Host apps: Purr (chat) + Palabra (Spanish cards) + the demo shell
```

## Run
```bash
npm install
cp .env.example .env.local   # fill in keys (never commit them)
npm run dev                  # engine :4000 + hosts :5173
```
Open http://localhost:5173/demo

## Licence
MIT. Third-party attributions in [`LICENSES.md`](LICENSES.md).
