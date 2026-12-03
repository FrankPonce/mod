# Submission form (NS27 Arctic Express Ground Hack)

Copy-paste each field.

## Project Title

MOD: Modules on Demand

## Description

Every app is missing a feature you'd use every day. With MOD, you just ask the app for it, in plain words.

MOD plans the request like a UI designer: it knows a dark mode is a header toggle, stickers belong next to the message box, and a game gets its own tab. That comes from 29 interaction patterns taken from HCI practice. **Keenable** researches what the feature needs: design guidance, live data sources (a real Miami bus feed), photos and artwork. An LLM then builds it as a sandboxed module, as app content (a flashcard deck, an outfit drawn to fit a pet), as a setting or as a theme. MOD verifies it, including a live render check for mods that use real data, and installs it instantly. **CREEM** credits are charged before any work and refunded automatically if the build fails.

The magic is that everything is saved, not regenerated. The next person who asks for the same feature **inherits it in about a second, with no AI call**, and one balanced CREEM transaction pays the creator 20% and the app developer 10%. The more people use MOD, the less AI it needs.

We built one app-agnostic engine and three real apps on top of it, all live:
- **Messages:** stickers from Keenable art, double-tap hearts, send location, live bus cards, custom themes with photo backgrounds, and "make it look like Instagram DMs": Keenable reads the reference's real design pages and MOD maps its colours and gradient onto the app (WhatsApp, Discord… too; nothing hardcoded).
- **Flashcards:** decks on any topic, speaking practice with ElevenLabs voices and speech recognition.
- **Mochi, a virtual-pet game:** "a pirate outfit" draws a hat, eyepatch and shirt that fit the pet, "make Mochi a cat" redraws the pet itself, and "add a whack-a-mole game" adds a mini-game tab that pays coins. For game studios this is DLC on autopilot: players make the skins, add-ons and mini-games, and the studio earns on every one.

Also built:
- Phone mode: scan a QR code and the app opens full screen on your own phone, with CREEM checkout inside the app.
- A public marketplace of every mod.
- Users can refine any mod ("add 4 more cards to it"), with lineage tracking.

Safety: generated code runs in an opaque-origin sandbox, every bridge call is checked against the mod's manifest, network access goes through an allowlisted proxy, and generated artwork passes a whitelist sanitizer.

Try it: https://modengine-production.up.railway.app/demo

## Track

Main track: Keenable × CREEM

## Challenges

- [x] **Challenge 2: Verda.** Every build runs on Verda inference by default (DeepSeek 4.1 Flash, with GLM-5.4 and Kimi K3 selectable per task through `VERDA_MODEL_<TASK>`), through one Anthropic-compatible adapter with Zod-validated structured output and a repair pass (`apps/engine/src/adapters/llm.ts`). Claude is only a fallback.
- [ ] Challenge 1: Boat. We don't use boat sandboxes, so leave it unticked.

## Project Screenshot (16:9)

`docs/cover.png` (1920×1080, deck style): Leo's Messages in the Instagram DMs look, Mochi as a pirate cat and Flashcards, all made by MOD. (Plain alternative: `docs/submission-screenshot.png`.)

## GitHub URL

https://github.com/FrankPonce/mod (public)

## Demo Link (YouTube/Loom)

Upload `video/out/MOD-demo.mp4` (the 2:00 promo, also on the landing site) to YouTube as *Unlisted*, or to Loom, and paste the link here.
