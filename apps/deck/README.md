# MOD pitch deck (`@mod/deck`)

An animated web presentation in MOD's brand. It follows docs/PITCH.md (bold cut): 9 slides (about 3 minutes: 2007 hook, the last wall, "AI is the developer", four live beats, market, QR finale) plus 4 appendix slides for Q&A, on a 1920×1080 stage that scales to any screen.

```bash
npm run dev -w @mod/deck     # http://localhost:5182/deck/
npm run build -w @mod/deck   # → apps/deck/dist (static; base "/deck/")
```

## Presenting

| Input | Action |
|---|---|
| → ↓ Space PageDown Enter, click the right ⅔, swipe, scroll | next build step |
| ← ↑ PageUp Backspace, click the left ⅓ | back |
| 1–9, Home, End, progress bar | jump to a slide (1–9 cover the first nine) |
| F | full screen |
| N | speaker notes (with timings) |

The URL hash tracks the position (`#4.2` = slide 4, step 2), so a reload resumes where you were. `?capture` turns transitions off for screenshots. Under `prefers-reduced-motion` every reveal becomes a plain fade, and the background, parallax and marquee stop.

## Files

- `src/deck.tsx`: the engine (stage scaling, steps, `<R>` reveals, `<Count>`, input handling, HUD, notes)
- `src/slides.tsx`: slide content and speaker notes. Claims match README.md, AGENTS.md and docs/brand.
- `src/bits.tsx`: phone frame, sparkle, icons, and the QR code (`qrcode-generator`)
- `src/styles.css`: the brand token roles (same as apps/site), slide transitions and reveal effects
- `public/shots/`: real captures from the live demo (3 Dec)
