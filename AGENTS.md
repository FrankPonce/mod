# Instructions for coding agents (Claude Code, Codex)

**Read [`docs/SPEC.md`](docs/SPEC.md) first.** It is the source of truth: contracts, pipeline, lanes, gates. Section numbers below refer to it.

## Ground rules
- Contracts in `packages/contract` are frozen after T+20; only the lead changes them (§28).
- Generated module code only ever runs in the sandbox (MCP Apps, §38; fallback §15). Never `eval` or import generated code in a host.
- Every external call (Claude, Keenable, CREEM, Verda) goes through an adapter in `apps/engine/src/adapters/` that logs to `call_log` (§20). AI OFF must short-circuit adapters.
- Money: debit before paid work, reverse on failure, idempotency keys always prefixed with the demo epoch (§19.6, §37 R3).
- Every colour in host apps comes from token-role CSS variables (`npm run lint:colors`, §4).
- One multiplexed SSE stream per browser tab (§37 R1).
- Never print, log or commit keys. `.env.local` only.
- Honest labels: anything replayed, cached or fixture-based says so in the UI.
- The engine is app-agnostic: never name a specific app in `apps/engine` or `packages/contract`. Everything app-specific (slots, data, collections, capabilities) arrives in the app's `HostCard` (`apps/hosts/src/<app>/host.ts`, registered via `POST /api/hosts`). Rules such as clarify questions are written against the card, not against an app.

## Stack
TypeScript · npm workspaces · Vite + React 19 + Tailwind v4 · Hono + @hono/node-server · node:sqlite · Zod 4 · @anthropic-ai/sdk · keenable · creem · esbuild · Playwright 1.65.2.

## Commands
- `npm run dev`: engine on :4000 + hosts on :5173 (`/demo`, `/purr`, `/palabra`)
- `npm run typecheck`, `npm test`, `npm run lint:colors`

## Sponsor docs
If the `_prep/docs-cache/` folder exists one level up, read it before writing CREEM, Keenable, Verda, MCP Apps or Hono integration code.
