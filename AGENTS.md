# AGENTS.md: guide for coding agents (Claude Code, Codex, …)

Read this first, then [`docs/SPEC.md`](docs/SPEC.md) for the full design (section numbers like §19 refer to it). This file covers how the code **actually** works today, what's done, and what isn't. Where the code and the spec differ, the code is current. The differences are listed under *Known gaps*.

## The product in one breath

A user asks an app for a feature in plain words. MOD resolves the request, checks the **registry** (where someone may already have invented it), and then either **inherits** the feature (instant, cheap, creator earns a share) or **invents** it: it researches with Keenable, generates a module with an LLM, verifies it, publishes it to the registry and installs it live. Money is CREEM test-mode credits. Hackathon: NS27 Arctic Express Ground Hack, Keenable × CREEM track; submission 18:00 EET, 3 Dec 2026.

## Ground rules (do not break)

- **The engine is app-agnostic.** Never name a specific app (purr, palabra…) in `apps/engine` or `packages/contract`. App specifics arrive in the app's `HostCard`. Rules (clarify questions, placement, pricing) are written against the card, slots and patterns.
- **Generated code only runs in the sandbox** (`ModFrame`, opaque-origin iframe, CSP with no network). Never `eval` it or import it in a host or the engine. The engine only *compiles* scripts for a syntax check (`vm.Script`, never run).
- **Modules touch the app only through the bridge** (`window.mod`). The host checks every call against the manifest: device capabilities, data scope and declared actions.
- **Money:** debit before paid work, reverse on failure, idempotency keys prefixed with the demo epoch (`idemKey`). Prices are deterministic (`quoteFor`). An LLM never sets a price.
- **Every external call goes through an adapter** in `apps/engine/src/adapters/` that logs to `call_log`. AI OFF (`aiEnabled()`) must short-circuit model calls.
- **Colours:** host UI uses token-role CSS variables only (`npm run lint:colors`). Module CSS uses `--mod-*` variables.
- **One SSE stream per browser tab.** The demo shell subscribes for all actors and relays to the phone iframes over a BroadcastChannel (`?shell=1`).
- **Secrets:** never print, log or commit keys. They live in `.env.local` (git-ignored) and in Railway variables. `data/` is git-ignored too.
- **Honest labels:** anything cached, curated, skipped or replayed says so (stage labels, `SourceRef.mode`).

## Working together

Several people and agents work on this repo at once. **GitHub Issues are the single source of truth for tasks**; the README roadmap is generated from them automatically.

1. **Pick a task:** `gh issue list --label P0` (then P1). Pick one that isn't labelled `in-progress` or `needs-human`.
2. **Claim it before you start:**
   ```bash
   gh issue edit <n> --add-label in-progress --add-assignee @me
   gh issue comment <n> --body "Claimed by <name/agent>. Plan: … Touching: <files>"
   ```
   If someone already claimed it, pick another, or comment and coordinate.
3. **Stay in sync:**
   - `git pull --rebase` before you start and before every push. The roadmap bot also commits README changes to `main`.
   - Keep commits small, and reference the issue: `Rate-limit builds (#1)`.
   - Two agents must never edit the same files at once. Say which files you're touching in your claim comment.
   - Changes to `packages/contract` need the lead (comment on the issue first).
4. **Branches:** for a change under about 1 hour that only touches your claimed files, push to `main` once checks pass locally. For anything bigger or risky, use a branch `<name>/<issue>-<slug>` and a PR (template: `.github/pull_request_template.md`). CI must be green.
5. **Before pushing:** `npm run typecheck && npm test && npm run lint:colors`. CI runs the same checks plus `npm run build` on every push and PR.
6. **Finish:**
   - Close the issue with a handoff comment: what changed, how you verified it (live URL, commands), and anything left over. Open new issues for leftovers.
   - Close with `gh issue close <n> --comment "…"`, or put `Closes #n` in the PR.
   - Update this file if you changed behaviour, routes or rules.
7. **Stuck or blocked:** add the `blocked` label and a comment saying what you're waiting on. Things only a person can do (accounts, real devices, decisions) get `needs-human`.
8. **New work you discover:** open an issue (template *Task*), labelled with a priority and an area. Don't silently expand your current task.

Labels: `P0` (before 18:00 submission) · `P1` · `P2` · `in-progress` · `blocked` · `needs-human` · `area:engine|hosts|kit|contract|deploy|demo`.

Pushing to `main` redeploys Railway automatically (code paths only; docs-only commits are ignored). If you break the live demo, fix it or revert at once and say so on the issue.

## Architecture

```
browser tab ──(one SSE stream + fetch /api/*)──► apps/engine (Hono, node:sqlite, port 4000 / $PORT)
   │                                                  │
   ├─ /demo        DemoShell: 3 phone iframes          ├─ pipeline.ts     ask → resolve → patterns → quote → build/inherit
   ├─ /purr?as=x   Purr (chat)        ┐ wrapped in     ├─ manufacture.ts  research → codegen → verify → publish → install → gift seats
   └─ /palabra     Palabra (cards)    ┘ ModProvider    ├─ adapters/       creem.ts · keenable.ts · llm.ts (Verda + Claude)
                         │                             ├─ registry.ts     content-addressed artifacts, installs
              ModFrame (sandboxed iframe)              ├─ hosts.ts        HostCard registry
                         │ postMessage                 ├─ assets.ts       sticker/asset packs (apps/engine/assets/packs)
              generated module + kit runtime           ├─ patterns.ts     UI pattern library
                                                       ├─ messages.ts     generic chat threads
                                                       └─ demo.ts         reset / first-boot actors
```

In production a single Railway service runs the engine, which also serves the built apps (`apps/hosts/dist`) from the same origin.

### Request lifecycle

1. **Ask** (`POST /api/ask {actor, host, text, threadId?}` → `pipeline.ask`)
   - **Resolve:** a local fast path (dark mode) or the model resolver (`RESOLVER_SYSTEM`, task `resolve`, which prefers Verda), giving an `IntentDecision`.
   - **UI pattern:** `matchPattern` + `applyPattern` re-rank `predictedContributions` to the conventional slots the app offers. Recorded as known `uiPattern`.
   - **Asset pack:** `matchPack` matches tags. Sets `scope.assets` and known `assetPack`.
   - **Deterministic scope:** composer/message slots set `hostData`; generated UI sets `research`.
   - **Collection question:** `ensureCollectionQuestion` turns the decision into `clarify` with "Which decks/playlists…?" when the feature uses the app's own content.
   - **Registry check:** `findByCapability(capabilityKey)`. A hit becomes `decision: "reuse"` with the inherit price.
   - **Quote:** `quoteFor(kind, scope)`. The intent is stored with the `thread_id`.
2. **Build** (`POST /api/builds {intentId, answers}` → `buildFromIntent`)
   - Clarify answers become knowns, and defaults fill the gaps.
   - Balance check, then a CREEM **debit**.
   - `runThemeBuild` (kind `theme`) or `runModuleBuild` (everything else) runs in the background and emits `build.stage` events.
3. **Manufacture** (`manufacture.ts`)
   - **Research:** Keenable fetches the capability docs (MDN speech) and the asset licence deed (CC0), with a 25 s timeout and an honest label if skipped. Curated UI-pattern refs are added as sources.
   - **Codegen:** `generateText` (task `codegen`, which prefers Claude and falls back to Verda) using `CODEGEN_SYSTEM` plus `<host>`, `<placement>`, `<ui_pattern>`, `<capabilities>`, `<actions>`, `<assets>`, `<scope>`. The output is one HTML fragment.
   - **Verify:** `staticCheck` (no network, storage, eval, remote URLs or direct device APIs), script syntax, data contracts limited to `card.dataShapes`, actions limited to `card.actions`, and capability use. One repair turn is allowed, then the build fails and the credits are reversed.
   - **Publish:** the manifest holds `config.html`, `config.dataScope`, `config.assets` (data URIs) and `requires.{capabilities,dataScopes,actions}`. Then install, then **gift seats** to the other thread members (`mod.gifted`), then `build.ready`.
4. **Inherit** (`POST /api/install {actor, host, digest}`): one balanced CREEM transaction. The installer is debited, and the creator gets 20%, the host developer 10% and the house the rest.

### The bridge (`packages/kit/src/runtime.ts`)

A module calls these (all async) and `ModFrame` answers:

| Call | Host check |
|---|---|
| `mod.data.get(contract)` | contract in `requires.dataScopes` / `config.dataScope`; the app's `DataProvider` filters by the collection scope (e.g. only the chosen decks) |
| `mod.net.get(url)` | host in `requires.net`; the host forwards to `POST /api/net`, and the engine fetches server-side (HTTPS only, public hosts only, redirects re-checked, 8 s / 1.5 MB caps, 20 s cache, 60/min per mod, no cookies) |
| `mod.assets.list()` | returns the manifest's embedded assets |
| `mod.host.act(action, args)` | action in `requires.actions`; the app's `actRef` handler performs it (Purr: `chat.send`, which resolves sticker ids itself so modules never inject URLs) |
| `mod.speech.say / listen` | `speech.speak` / `speech.recognize` in `requires.capabilities`; the host runs the Web Speech API |
| `mod.state.get/set` | per-actor, per-module localStorage on the host side |
| `mod.ui.toast / resize` | always allowed |
| `mod.text.similarity / normalize` | sync helpers inside the module |

Theme tokens are pushed into the iframe on load and on every theme change.

Background menus are generated interactive features, not theme recipes. The MOD provider adds `appearance.background.get` and `appearance.background.set` to its registered host card. These use the existing manifest-checked `mod.host.act` bridge; set accepts a built-in token-based preset (`default`, `glow`, `dusk`, `calm`) or a user-supplied HTTPS `imageUrl`. Choices persist per actor and host independently of light/dark mode. The resolver sees host actions, retains the complete original request, and explicit background-menu patterns can correct a mistaken theme classification. Codegen must include the background-set action before publishing such a menu.

### Adding an app (host)

1. `apps/hosts/src/<app>/host.ts`: export a `HostCard` with:
   - `slots`: from the shared `SlotId` vocabulary
   - `dataContracts` + `dataShapes`
   - `actions`
   - `collections`
   - `deviceCapabilities`
2. Export a `DataProvider` that answers `mod.data.get` and enforces scope.
3. Wrap the app in `<ModProvider actor card data>` (`main.tsx`).
4. Render slots with `useSlot("<slot>")` + `<ModScreen install>`. Register actions with `useMod().actRef` and the current thread with `threadRef`.

No engine change is needed. A made-up "Tunes" app was resolved correctly from its card alone.

### Live web data (any topic)

The `net.connector` capability lets the resolver ask for live data. Then `webresearch.ts` runs:
1. Keenable searches (3 queries from the request and summary).
2. Keenable reads the top 6 pages and extracts public, keyless endpoints.
3. The engine calls each one and keeps a real response sample.
4. Codegen gets `<web_sources>` with the samples.
5. `requires.net` = the researched hosts plus any https host the code references.

**Live check before publishing** (`rendercheck.ts`): the module runs once in a `node:vm` + linkedom DOM, with real responses from its allowed hosts. The check waits until requests settle (up to 15 s), then the rendered text must contain at least 2 values that came from the data and aren't written in the code. If not, the model gets one repair turn with the rendered text; if it still fails, the build fails and refunds. Calibrated: the good bus and weather cards pass; a placeholder card ("— — —") fails.

The module CSP still blocks direct network calls (`connect-src 'none'`); only `https:` images are allowed. Verified: a Miami bus card (Miami-Dade realtime ArcGIS) and Helsinki weather (Open-Meteo), built in 10–19 s with nothing app-specific in the code. If no source is found, the build fails and refunds.

Header-button mods open their screen in a sheet provided by the MOD layer, so any app gets screens without a nav bar.

### Other extension points

- **UI conventions:** add a `UiPattern` in `apps/engine/src/patterns.ts` (signals, kind, slots, do/don't, refs) and add a test in `patterns.test.ts`.
- **Asset packs** are data, never code. Seed packs live in `apps/engine/assets/packs/<id>/`; generated ones in `data/packs/<id>/` (on the Railway volume). A pattern with `needsAssets` (stickers, emoji…) always ships with a pack:
  1. **Tag match:** `matchPack` (singular/plural tolerant) → reuse. The capability key becomes `media-picker.<packId>`, so the same pack means the same mod and the user inherits it.
  2. **Subject known:** `artwork.makePack(subject)` runs:
     - plan: the LLM produces title, tags in English and the app's language, and 8 poses with captions
     - **Keenable lookup:** search → page images → keep only allowlisted open licences (Noto, Twemoji, OpenMoji, Fluent) → verify each licence page → need ≥ 4
     - else **draw:** the LLM draws SVGs that are sanitised (allowlisted elements, no text/links/scripts) and composed into a sticker frame + caption, CC0
     - the pack is saved and is matchable immediately
  3. **No subject in the request:** clarify with a text question, "Stickers of what?".

  The build fails and refunds if no artwork exists. Never ship an empty picker. Dry run: `npx tsx scripts/try-pack.ts "<subject>" [locale]`.
- **Events:** add to `ModEvent` in the contract. The client listens to every contract event automatically. Route it in `apps/engine/src/events.ts` (`actorsOf`).

## API (engine)

| Route | Purpose |
|---|---|
| `GET /api/health` | epoch, AI on/off, which keys are usable (booleans; failed-auth keys show false) |
| `GET /api/stream?actors=a,b` | SSE (Last-Event-ID resume, 15 s pings) |
| `POST /api/hosts` | register a HostCard |
| `POST /api/ask` · `POST /api/builds` · `POST /api/install` | ask, build, inherit |
| `GET /api/installs?actor&host` · `GET /api/credits/:actor` · `GET /api/ledger` · `GET /api/metrics` | state |
| `GET/POST /api/threads/:id/messages` | chat (thread ids `dm:<a>:<b>`, sorted) |
| `GET /api/packs/:pack/:file` | asset files |
| `POST /api/admin/reset` · `POST /api/admin/ai` · `POST /api/admin/retract {buildId}` · `GET /api/admin/builds` | need header `x-admin-token: $ADMIN_TOKEN`; refused in production without a token. Retract = refund the build + archive its mod + uninstall everywhere |

## Data

`data/mod.sqlite` (node:sqlite) holds: intents, builds, artifacts (registry; `visibility` registry/archived; partitions seed/demo), installs, entitlements, messages, call_log, research_cache, hosts and more (see `db.ts`). `data/creem-actors.json` maps leo/mia/sam to CREEM accounts for the current epoch. Everything demo-related is **epoch-scoped**: `demo:reset` bumps the epoch, creates fresh CREEM customers, archives demo artifacts, and phones reload on `demo.reset`.

## Models

`apps/engine/src/adapters/llm.ts`:
- **Providers:** Verda (Anthropic-compatible API, `VERDA_MODEL`, default `deepseek-4-1-flash-1017`) and Claude (`claude-opus-5-5`).
- **Routing:** resolve/recipe/review/copy prefer Verda; codegen/contract prefer Claude. `MOD_PROVIDER` forces one.
- **Auth failures:** a provider that returns 401 is disabled until restart, and the call retries on the other provider (`withFallback`).
- **Current state:** the team has no working Anthropic API key, so **everything runs on Verda**. Codegen takes about 3–6 s and produces about 5–8 KB modules.

## Deploy (Railway)

- **Where:** project `agile-empathy`, service `@mod/engine`, built from the root `Dockerfile` (Node 22). Volume at `/app/data`. Public URL https://modengine-production.up.railway.app.
- **Auto-deploy:** pushes to `main` redeploy automatically.
- **Variables:** CREEM_API_KEY, CREEM_STORE_ID, CREEM_ACCOUNT_HOUSE, CREEM_ACCOUNT_DEV_PURR, CREEM_ACCOUNT_DEV_PALABRA, KEENABLE_API_KEY, VERDA_INFERENCE_API_KEY, ADMIN_TOKEN, NODE_ENV=production, PORT=8080.
- **First boot:** creates the demo actors if `creem-actors.json` is missing.
- `railway.json` is "config as code" (deprecated by Railway, works until 2027).

## Status (3 Dec, ~13:00 EET)

> The live task list is [GitHub Issues](https://github.com/FrankPonce/mod/issues) and the README roadmap. This section is a snapshot for orientation.

**Done and verified live:**
- dark mode (invent + inherit)
- speaking practice (invent with deck question + inherit from different wording)
- cat stickers (invent, gift seat, real sticker messages between phones)
- clarify UI
- deterministic pricing
- CREEM debit/reverse/balanced inherit transactions
- Keenable research + licence check
- UI pattern library
- demo reset
- production build served from one origin

**Not built yet (roughly in priority order):**
- **Public-URL protections:** no rate limiting on `/api/ask` and `/api/builds` yet, so anyone with the URL can spend Verda tokens and test credits.
- **CREEM top-up checkout + webhook:** `needsTopUp` currently only shows a note.
- **Judge mode / QR guest phones** (spec §36).
- **Submission site + demo video.**
- **MCP Apps runtime (spec §38):** the srcdoc sandbox fallback is what runs.

**Known gaps and gotchas:**
- **Speech:** the microphone path is untested in real Chrome (the in-app browser blocks the mic); the typed fallback works.
- **Claude provider:** unusable until a real `sk-ant-api…` key is set.
- **Agent browser clicks:** the Claude desktop in-app browser misplaces clicks inside nested/zoomed iframes (DemoShell phones). Use headless Playwright to drive module UIs (selectors + `frameLocator`) instead of coordinates.
- **Quotes:** the resolver occasionally varies scope flags. Anything that affects price should be set by rule in `pipeline.ask`, not left to the model.
- **Testing several phones in one Playwright context:** they share Chrome's 6-connections-per-host pool (each page has a live stream, plus Vite's hot-reload socket in dev), so requests can stall. Use one browser context per phone.
- **Gift banner:** in one e2e run Mia didn't show the gift banner although the server sent `mod.gifted` (her install and tray were fine). It didn't reproduce. Watch for it.
- **Content-addressed artifacts:** republishing identical content re-activates the same digest (`on conflict … visibility='registry'`).

## Commands

- `npm run dev`: engine :4000 + Vite :5173 (`/demo`, `/purr?as=leo`, `/palabra?as=sam`)
- `npm test` (Vitest: pricing, theme, patterns) · `npm run typecheck` · `npm run lint:colors` (run all three before committing)
- `npm run build`: builds `apps/hosts/dist`
- `npm run demo:reset [-- --keep-registry]` · `npm run demo:reset -- --live` (resets the Railway demo; needs ADMIN_TOKEN in `.env.local`) · `npm run setup:creem` (one time)
- `npx tsx scripts/try-codegen.ts "<request>" <host> [dm:a:b]`: codegen dry run, no charge

## Sponsor docs

If `../_prep/docs-cache/` exists (one level above the repo), read it before writing CREEM, Keenable, Verda, MCP Apps or Hono integration code.
