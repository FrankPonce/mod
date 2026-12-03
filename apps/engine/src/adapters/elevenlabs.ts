// ElevenLabs adapter: natural text-to-speech (Flash v2.5, ~1 s) and speech-to-text (Scribe, ~1 s), server-side so the
// key never reaches the browser. TTS results are cached on disk by content hash. Every call is logged.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { db, aiEnabled } from "../db.ts";
import { env } from "../env.ts";

const API = "https://api.elevenlabs.io/v1";
const key = () => process.env.ELEVENLABS_API_KEY;
export const hasSpeech = () => Boolean(key());

// Voices per language (override with ELEVENLABS_VOICE_<LANG>, e.g. ELEVENLABS_VOICE_ES).
const VOICES: Record<string, string> = {
  es: "tPj27q4aRdkqwcZ2tKGY", // "Luca": peninsular Spanish
  en: "TX3LPaxmHKxFdv7VOQHJ", // "Liam"
};
const voiceFor = (lang: string) => process.env[`ELEVENLABS_VOICE_${lang.toUpperCase()}`] ?? VOICES[lang] ?? VOICES.en!;
const short = (lang: string) => (lang || "en").slice(0, 2).toLowerCase();

const log = (op: string, ms: number, ok: boolean) =>
  db.prepare("insert into call_log(adapter, op, ms, ok, mode, at) values('elevenlabs', ?, ?, ?, 'live', datetime('now'))").run(op, ms, ok ? 1 : 0);

const cacheDir = resolve(env.dataDir, "tts");

export async function tts(text: string, langIn: string): Promise<Buffer> {
  if (!key()) throw new Error("speech unavailable");
  if (!aiEnabled()) throw new Error("AI OFF");
  const lang = short(langIn);
  const clean = text.trim().slice(0, 300);
  const voice = voiceFor(lang);
  const file = resolve(cacheDir, `${createHash("sha256").update(`${voice}|${lang}|${clean}`).digest("hex").slice(0, 24)}.mp3`);
  if (existsSync(file)) return readFileSync(file);
  const t0 = performance.now();
  const r = await fetch(`${API}/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: "POST", headers: { "xi-api-key": key()!, "Content-Type": "application/json" },
    body: JSON.stringify({ text: clean, model_id: "eleven_flash_v2_5", language_code: lang }),
    signal: AbortSignal.timeout(15000),
  });
  log("tts", Math.round(performance.now() - t0), r.ok);
  if (!r.ok) throw new Error(`tts ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(file, buf);
  return buf;
}

export async function stt(audio: Buffer, mime: string, langIn: string): Promise<{ transcript: string; confidence: number }> {
  if (!key()) throw new Error("speech unavailable");
  if (!aiEnabled()) throw new Error("AI OFF");
  const fd = new FormData();
  fd.append("model_id", "scribe_v1");
  fd.append("language_code", short(langIn));
  fd.append("tag_audio_events", "false");
  fd.append("file", new Blob([new Uint8Array(audio)], { type: mime || "audio/webm" }), "speech.webm");
  const t0 = performance.now();
  const r = await fetch(`${API}/speech-to-text`, { method: "POST", headers: { "xi-api-key": key()! }, body: fd, signal: AbortSignal.timeout(20000) });
  log("stt", Math.round(performance.now() - t0), r.ok);
  if (!r.ok) throw new Error(`stt ${r.status}`);
  const j = (await r.json()) as { text?: string; language_probability?: number };
  return { transcript: (j.text ?? "").trim(), confidence: j.language_probability ?? 0 };
}
