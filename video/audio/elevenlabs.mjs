// Generates the VO (one mp3 per beat) and a music bed with ElevenLabs.
// Reads ELEVENLABS_API_KEY from repo/.env.local (never printed). Usage: node elevenlabs.mjs [--vo] [--music] [--voice <id>]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../..");
const env = Object.fromEntries(fs.readFileSync(path.join(REPO, ".env.local"), "utf8").split(/\r?\n/)
  .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const KEY = env.ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error("ELEVENLABS_API_KEY missing in repo/.env.local"); process.exit(1); }
const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const doVo = args.includes("--vo") || !args.includes("--music");
const doMusic = args.includes("--music") || !args.includes("--vo");
const VOICE = arg("voice", env.ELEVENLABS_VOICE_ID || "TX3LPaxmHKxFdv7VOQHJ"); // "Liam": energetic young American creator
const MODEL = arg("model", "eleven_v3"); // v3 performs audio tags like [excited]
const ONLY = arg("only", ""); // comma-separated beats to regenerate
const API = "https://api.elevenlabs.io/v1";

async function post(url, body) {
  const r = await fetch(API + url, { method: "POST", headers: { "xi-api-key": KEY, "content-type": "application/json", accept: "audio/mpeg" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${url.split("?")[0]} → HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return Buffer.from(await r.arrayBuffer());
}
const dur = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", f]).toString().trim();

const timeline = JSON.parse(fs.readFileSync(path.join(HERE, "../motion/timeline.json"), "utf8"));
const lines = JSON.parse(fs.readFileSync(path.join(HERE, "../motion/vo-lines.json"), "utf8"));
const order = Object.keys(timeline).filter((k) => k !== "end").sort((a, b) => timeline[a] - timeline[b]);

if (doVo) {
  fs.mkdirSync(path.join(HERE, "vo"), { recursive: true });
  const report = [];
  for (const [i, beat] of order.entries()) {
    const next = order[i + 1] ? timeline[order[i + 1]] : timeline.end;
    const budget = next - timeline[beat] - 0.5;
    const file = path.join(HERE, "vo", `${String(i + 1).padStart(2, "0")}-${beat}.mp3`);
    if (ONLY && !ONLY.split(",").includes(beat)) continue;
    let d = 0, tries = 0, tempo = 1;
    const v3 = MODEL.startsWith("eleven_v3");
    for (;;) {
      const audio = await post(`/text-to-speech/${VOICE}?output_format=mp3_44100_128`, v3
        ? { text: lines[beat].tagged || lines[beat].text, model_id: MODEL, voice_settings: { stability: 0.0, similarity_boost: 0.8, use_speaker_boost: true } }
        : { text: lines[beat].text, model_id: MODEL, voice_settings: { stability: 0.3, similarity_boost: 0.8, style: 0.8, use_speaker_boost: true, speed: 1.1 } });
      fs.writeFileSync(file, audio);
      d = dur(file);
      if (d <= budget * 1.15 || ++tries >= 3) break; // creative takes vary: retry long ones
    }
    if (d > budget) { // tighten with a pitch-preserving tempo change
      tempo = Math.min(1.25, d / budget + 0.01);
      const tmp = file.replace(".mp3", ".tmp.mp3");
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-af", `atempo=${tempo.toFixed(3)}`, "-b:a", "128k", tmp]);
      fs.renameSync(tmp, file); d = dur(file);
    }
    const speed = tempo.toFixed(2);
    report.push(`${beat}: ${d.toFixed(2)} s of ${budget.toFixed(2)} s budget (speed ${speed})${d > budget ? "  ⚠ OVER" : ""}`);
    console.log(report.at(-1));
  }
  fs.writeFileSync(path.join(HERE, "vo", "durations.txt"), report.join("\n") + "\n");
}

if (doMusic) {
  const prompt = "Upbeat Y2K electro-pop instrumental for a tech product launch video: glossy synths, bright arpeggios, punchy 2-step / future-garage drums, sparkly chimes, 118 BPM, confident and optimistic, sleek and modern, builds energy toward the end, clean ending. No vocals.";
  const out = path.join(HERE, "music.mp3");
  try {
    fs.writeFileSync(out, await post("/music?output_format=mp3_44100_128", { prompt, music_length_ms: 120000, model_id: "music_v1" }));
    console.log("music:", dur(out).toFixed(1), "s (Eleven Music)");
  } catch (e) {
    console.log("Eleven Music unavailable (" + e.message.slice(0, 120) + "), falling back to sound generation loop");
    fs.writeFileSync(path.join(HERE, "music-loop.mp3"), await post("/sound-generation", { text: prompt, duration_seconds: 22, prompt_influence: 0.6 }));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-stream_loop", "-1", "-i", path.join(HERE, "music-loop.mp3"), "-t", "120", "-af", "afade=t=out:st=116:d=4", out]);
    console.log("music:", dur(out).toFixed(1), "s (looped sound generation)");
  }
}
