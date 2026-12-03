# MOD demo video (2:00)

| Path | What |
|---|---|
| `script.md` | Script, VO with timings, storyboard, shot list, novelty points, claims → proof |
| `capture/` | Real screens from the live demo (390×844 @2x). `capture.cjs` re-captures (spends one sticker build on Leo; `--no-build` to skip), `market.cjs` captures `/market`. `capture-log.txt` has measured timings. |
| `motion/` | three.js scene (`index.html`, `scene.js`): chrome phones with the captures as screens, Y2K chrome overlays. `timeline.json` = beat start times; `vo-lines.json` = VO text per beat. `render.cjs` renders frame by frame to MP4. |
| `audio/elevenlabs.mjs` | ElevenLabs VO per beat (`audio/vo/NN-beat.mp3`, auto speed-up if a line overruns) + music bed (`audio/music.mp3`). Key from `repo/.env.local` `ELEVENLABS_API_KEY` (optional `ELEVENLABS_VOICE_ID`). |
| `assemble.mjs` | Mux motion + VO at beat starts + ducked music → `out/MOD-demo.mp4` |

Rebuild everything (Node 22, ffmpeg on PATH, Playwright from `%LOCALAPPDATA%/Temp/pw-prefetch`):

```bash
cd video/motion && npm i                                   # three.js
NODE_PATH="$LOCALAPPDATA/Temp/pw-prefetch/node_modules" node render.cjs            # → out/motion.mp4 (~10 min)
NODE_PATH="$LOCALAPPDATA/Temp/pw-prefetch/node_modules" node render.cjs --stills 5,20,40   # quick preview stills
cd .. && node audio/elevenlabs.mjs                          # VO + music
node assemble.mjs                                           # → out/MOD-demo.mp4
```

To retime: edit `motion/timeline.json` (and `vo-lines.json`), re-render, re-run audio and assemble. Large media (`out/*.mp4`, `capture/rec/`) is git-ignored.
