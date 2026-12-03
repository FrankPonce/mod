// Muxes out/motion.mp4 + audio/vo/*.mp3 (each placed at its beat start) + audio/music.mp3 (ducked) → out/MOD-demo.mp4
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const tl = JSON.parse(fs.readFileSync(path.join(HERE, "motion/timeline.json"), "utf8"));
const LEAD = 0.25; // seconds after the beat starts
const voDir = path.join(HERE, "audio/vo");
const vos = fs.existsSync(voDir) ? fs.readdirSync(voDir).filter((f) => /^\d\d-\w+\.mp3$/.test(f)).sort() : [];
const music = path.join(HERE, "audio/music.mp3");
const hasMusic = fs.existsSync(music);
const out = path.join(HERE, "out/MOD-demo.mp4");

const inputs = ["-i", path.join(HERE, "out/motion.mp4")];
const parts = [];
vos.forEach((f, i) => {
  const beat = f.slice(3, -4);
  inputs.push("-i", path.join(voDir, f));
  const ms = Math.round(((tl[beat] ?? 0) + (beat === "hook" ? 0.6 : LEAD)) * 1000);
  parts.push(`[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${ms}|${ms}[v${i}]`);
});
let filter;
const voMix = vos.length ? `${vos.map((_, i) => `[v${i}]`).join("")}amix=inputs=${vos.length}:normalize=0,volume=1.6[vo]` : "";
if (hasMusic) {
  inputs.push("-i", music);
  const m = vos.length + 1;
  parts.push(`[${m}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:${tl.end},afade=t=in:d=0.5,afade=t=out:st=${tl.end - 3}:d=3,volume=0.55[mus]`);
  if (vos.length) {
    parts.push(voMix.replace("[vo]", ",asplit=2[vo][vokey]"));
    parts.push(`[mus][vokey]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck]`);
    parts.push(`[duck][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]`);
  } else parts.push(`[mus]anull[a]`);
} else if (vos.length) { parts.push(voMix.replace("[vo]", ",alimiter=limit=0.95[a]")); }
filter = parts.join(";");

const args = ["-y", "-loglevel", "error", ...inputs];
if (filter) args.push("-filter_complex", filter, "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k");
else args.push("-map", "0:v");
args.push("-c:v", "copy", "-t", String(tl.end), "-movflags", "+faststart", out);
execFileSync("ffmpeg", args, { stdio: "inherit" });
console.log("wrote", out, `(${vos.length} VO clips, music: ${hasMusic})`);
