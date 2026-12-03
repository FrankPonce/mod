// Loads .env.local from the repo root (never printed, never committed).
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const envFile = resolve(root, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);

export const env = {
  root,
  port: Number(process.env.ENGINE_PORT ?? 4000),
  sandboxPort: Number(process.env.SANDBOX_PORT ?? 4001),
  dataDir: resolve(root, "data"),
  has: {
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    keenable: Boolean(process.env.KEENABLE_API_KEY),
    creem: Boolean(process.env.CREEM_API_KEY),
    verda: Boolean(process.env.VERDA_INFERENCE_API_KEY),
  },
};
