# MOD brand kit

**MOD — Modules on Demand.** Files in this folder: `mod-mark.svg` (app icon / favicon), `mod-wordmark.svg` (light backgrounds), `mod-wordmark-on-dark.svg` (dark backgrounds), `lovable-prompt.md` (paste-ready prompt for an alternative site).

## Positioning

> **MOD lets anyone ask any app for a feature in plain words. It's invented once, verified in a sandbox, and inherited by everyone after — instantly, with zero AI calls.**

The one-breath version: *the app store where the users write the apps.*

Who it's for: app makers who never get to the bottom of their backlog, and the people using those apps who know exactly what they want.

## Headline and taglines

Hero headline: **THE NEW ERA OF APP DEVELOPMENT IS HERE.**

Taglines (first one is primary):
1. **Invent once. Inherit everywhere.**
2. Ask for it. Get it. Pass it on.
3. Your backlog, built by the people who want it.
4. Pay to invent. Pay less to inherit. Never pay for inference again.
5. The AI is the developer, not the product.

## Bold claims we can back up

Every one of these is true of the live demo. Keep them that way: no invented metrics.

| Claim | Why it's true |
|---|---|
| **0 AI calls to inherit.** | Inheriting installs a published artifact from the registry. No model runs. |
| **AI OFF, and everything keeps working.** | Installed modules are plain sandboxed HTML. Inference is only used to invent. |
| **Fail? Full refund, automatically.** | Credits are debited before a build and reversed by CREEM if verification fails. |
| **The inventor earns 20% of every inherit.** | One balanced CREEM transaction: creator 20%, app developer 10%. |
| **110 credits to invent, 30 to inherit.** | Speaking practice in the demo. Prices are deterministic rules, never set by an LLM. |
| **Generated code never touches your app.** | Opaque-origin iframe, no-network CSP, every bridge call checked against a manifest. |
| **Any app joins with one host card.** | The engine is app-agnostic; a made-up app resolved correctly from its card alone. |
| **Every reuse is almost pure margin.** | Inherit costs ≈ $0 inference and is priced 5–30 credits (spec cost model; label as estimate). |
| **The app store where users write the apps.** | `/market` lists every published mod with creator, app, placement, inherit price, downloads and earnings. |
| **App developers earn 10% of every inherit in their app.** | Host developer share in the same CREEM transaction. |
| **Credit packs: €10 for 1,000, €25 for 3,000.** | CREEM checkout products; packs cut the 3.9% + $0.40 fee to ~7.9% / ~5.5%. |

## Voice

Plain, confident, a little playful. Y2K-era enthusiasm with modern restraint: we're genuinely excited, and we say exactly what happens.

- Short sentences. Verbs first. "Ask. Build. Inherit."
- Big claims, then the proof right under them.
- Real names and real requests in quotes: *"add cat stickers so I can send them to Mia"*.
- Say what's test mode, cached or curated. Honesty is part of the brand.
- Avoid: "revolutionary", "seamless", "leverage", "unlock", "harness the power of".

## Colour

The product uses **token roles** (`--mod-bg`, `--mod-surface`, `--mod-text`, `--mod-accent`, …); components never use raw colours (`npm run lint:colors`). The brand follows the same rule: marketing surfaces define the roles once and add a few brand-only roles.

| Role | Hex | Use |
|---|---|---|
| `--mod-bg` (night) | `#0a0b18` | Page background on marketing surfaces |
| `--mod-surface` | `#13152a` | Cards |
| `--mod-surface2` | `#1c1f3a` | Raised cards, inputs |
| `--mod-text` | `#f4f4fa` | Body text on night (17.8:1) |
| `--mod-text-muted` | `#a3a8c3` | Secondary text on night (8.0:1) |
| `--mod-border` | `#2a2e52` | Hairlines |
| `--mod-accent` (indigo) | `#4f46e5` | Product accent, "invent". Same value the apps ship |
| `--brand-indigo-bright` | `#8b84ff` | Indigo for text on night (6.1:1) |
| `--brand-spark` (coral) | `#ff6b4a` | The module tile, "inherit", CTAs on dark |
| `--brand-holo-cyan` | `#7cf7ff` | Iridescent highlight |
| `--brand-holo-pink` | `#ff7ad9` | Iridescent highlight |
| `--brand-holo-lime` | `#d4ff5a` | Badges, "new" stickers |
| `--brand-chrome` | `#e9ecf5 → #9aa3b8 → #ffffff` | Chrome gradient for display type |
| Paper | `#f7f7fb` / ink `#14161f` | Light surfaces (the apps' own `--mod-bg` / `--mod-text`) |

Holo colours are for gradients, outlines and stickers, never body text on light. Coral on white is for shapes and large text only.

## Type

- **Display:** [Unbounded](https://fonts.google.com/specimen/Unbounded) 700/800 (OFL). Wide, rounded, unmistakably Y2K, still clean. Uppercase for hero lines, tight tracking.
- **Body/UI:** the system stack the apps already use (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`). Fast, native, readable.
- **Labels/code:** `ui-monospace, "SF Mono", Consolas, monospace`, uppercase, 0.12em tracking, for eyebrows and stat labels.

## Logo

The mark is a rounded **app tile** with a smaller **module tile** snapping into its corner, separated by a clean gap: something new plugging into an app you already have. In the wordmark the tile replaces the O: **M▣D**.

- Indigo base tile = the app. Coral module = the feature somebody asked for.
- Clear space: the height of the small tile on every side.
- Minimum size: mark 16 px, wordmark 72 px wide.
- Don't: recolour the tiles to the same colour, rotate, add drop shadows, or close the gap.

## Graphic language

- **Sparkles** (four-point stars ✦) mark the moment of invention.
- **Sticker badges** (rotated pills: "NEW!", "0 AI CALLS", "+20% TO YOU") carry claims.
- **Chrome** display type and **holo** gradient borders for the hero and key numbers.
- Real screenshots from the live demo in phone frames, never mock UI.
- Motion: slow marquee of real requests, gentle float on phones. All off under `prefers-reduced-motion`.
