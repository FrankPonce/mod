// Loads .env.local from the repo root (never printed, never committed).
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const envFile = resolve(root, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);

// A key counts as set only if it looks real: printable ASCII, no placeholders like "…" or "<key>".
export const realKey = (v: string | undefined) => Boolean(v && v.length >= 16 && /^[\x21-\x7e]+$/.test(v) && !/[<>]/.test(v));
for (const k of ["ANTHROPIC_API_KEY", "KEENABLE_API_KEY", "VERDA_INFERENCE_API_KEY", "CREEM_API_KEY"]) {
  if (process.env[k] !== undefined && !realKey(process.env[k])) delete process.env[k];
}

export const env = {
  root,
  port: Number(process.env.PORT ?? process.env.ENGINE_PORT ?? 4000), // PORT is set by hosting platforms
  sandboxPort: Number(process.env.SANDBOX_PORT ?? 4001),
  dataDir: resolve(root, "data"),
  has: {
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    keenable: Boolean(process.env.KEENABLE_API_KEY),
    creem: Boolean(process.env.CREEM_API_KEY),
    verda: Boolean(process.env.VERDA_INFERENCE_API_KEY),
  },
};
