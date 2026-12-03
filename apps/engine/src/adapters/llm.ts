// Model adapter: Claude (Anthropic) + Verda (Anthropic-compatible) behind one call (SPEC §20, §41.3).
// Routing: light tasks prefer Verda, code generation prefers Claude; each falls back to the other.
// Output is always validated with Zod; Claude uses native structured outputs, Verda uses JSON + one repair.
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { db, aiEnabled } from "../db.ts";

export type Task = "resolve" | "recipe" | "review" | "copy" | "contract" | "codegen";
type Provider = "claude" | "verda";

const MODELS = {
  claude: { default: "claude-opus-5-5" },
  verda: { default: process.env.VERDA_MODEL ?? "deepseek-4-1-flash-1017" },
} as const;

let claude: Anthropic | null = null;
let verda: Anthropic | null = null;
const clients = () => {
  if (!claude && process.env.ANTHROPIC_API_KEY) claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  if (!verda && process.env.VERDA_INFERENCE_API_KEY) verda = new Anthropic({ baseURL: "https://inference.verda.com", apiKey: process.env.VERDA_INFERENCE_API_KEY });
  return { claude, verda };
};

// Providers that failed authentication are switched off until restart (e.g. a login token instead of an API key).
const authFailed = new Set<Provider>();
export function availableProviders(): Provider[] {
  const c = clients();
  return ([c.claude && "claude", c.verda && "verda"].filter(Boolean) as Provider[]).filter((p) => !authFailed.has(p));
}
export const authFailedProviders = () => [...authFailed];
const markIfAuthError = (p: Provider, e: unknown) => {
  if ((e as { status?: number }).status === 401) authFailed.add(p);
};

/** Per-task override, e.g. VERDA_MODEL_CODEGEN=kimi-k3-1-pro (smarter, slower, pricier) while planning stays fast. */
const modelFor = (provider: Provider, task: Task) =>
  process.env[`${provider === "verda" ? "VERDA" : "ANTHROPIC"}_MODEL_${task.toUpperCase()}`] ?? MODELS[provider].default;

function route(task: Task): Provider | null {
  const order: Provider[] = task === "codegen" || task === "contract" ? ["claude", "verda"] : ["verda", "claude"];
  const forced = process.env.MOD_PROVIDER as Provider | undefined; // e.g. MOD_PROVIDER=claude for benchmarks
  const av = availableProviders();
  if (forced && av.includes(forced)) return forced;
  return order.find((p) => av.includes(p)) ?? null;
}

export class GenerationDisabled extends Error {}
export class NoProvider extends Error {}

function log(provider: Provider, task: Task, ms: number, ok: boolean, buildId?: string, usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number | null }) {
  db.prepare(`insert into call_log(adapter, op, ms, tokens_in, tokens_out, cache_read, ok, mode, build_id, at)
    values(?, ?, ?, ?, ?, ?, ?, 'live', ?, datetime('now'))`).run(
    provider, task, ms, usage?.input_tokens ?? null, usage?.output_tokens ?? null, usage?.cache_read_input_tokens ?? null, ok ? 1 : 0, buildId ?? null);
}

const stripFences = (s: string) => s.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();

/** Generate a value matching `schema`. Throws GenerationDisabled when AI OFF, NoProvider when no keys. */
export async function generate<S extends z.ZodType>(opts: Parameters<typeof generateOnce<S>>[0]): ReturnType<typeof generateOnce<S>> {
  return withFallback(() => generateOnce(opts));
}

/** Retry once on the other provider when the first one fails authentication (it is then disabled until restart). */
async function withFallback<T>(fn: () => Promise<T>): Promise<T> {
  const before = availableProviders().length;
  try { return await fn(); }
  catch (e) {
    if ((e as { status?: number }).status === 401 && availableProviders().length > 0 && availableProviders().length < before) return fn();
    throw e;
  }
}

async function generateOnce<S extends z.ZodType>(opts: {
  task: Task; schema: S; system: string; user: string; buildId?: string; maxTokens?: number; effort?: "low" | "medium" | "high";
}): Promise<{ value: z.infer<S>; provider: Provider; model: string; ms: number }> {
  if (!aiEnabled()) throw new GenerationDisabled("AI is off");
  const provider = route(opts.task);
  if (!provider) throw new NoProvider("No model key set (ANTHROPIC_API_KEY or VERDA_INFERENCE_API_KEY)");
  const client = clients()[provider]!;
  const model = modelFor(provider, opts.task);
  const t0 = performance.now();

  if (provider === "claude") {
    try {
      const res = await client.messages.parse({
        model, max_tokens: opts.maxTokens ?? 8000,
        system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral", ttl: "1h" } }],
        messages: [{ role: "user", content: opts.user }],
        output_config: { format: zodOutputFormat(opts.schema), effort: opts.effort ?? "low" },
        ...(opts.task === "codegen" && process.env.MOD_FAST !== "0" ? { speed: "fast" as const } : {}),
      });
      const ms = Math.round(performance.now() - t0);
      log(provider, opts.task, ms, true, opts.buildId, res.usage);
      if (res.stop_reason === "refusal" || res.parsed_output == null) throw new Error(`model returned no valid output (${res.stop_reason})`);
      return { value: res.parsed_output as z.infer<S>, provider, model, ms };
    } catch (e) {
      log(provider, opts.task, Math.round(performance.now() - t0), false, opts.buildId);
      markIfAuthError(provider, e);
      throw e;
    }
  }

  // Verda: JSON instruction + Zod validation + one repair turn.
  const schemaJson = JSON.stringify(z.toJSONSchema(opts.schema));
  const system = `${opts.system}\n\nRespond with ONE JSON object only (no prose, no markdown fences) that validates against this JSON Schema:\n${schemaJson}`;
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: opts.user }];
  for (let attempt = 0; attempt < 2; attempt++) {
    let res: Anthropic.Message;
    try { res = await client.messages.create({ model, max_tokens: opts.maxTokens ?? 8000, system, messages }); }
    catch (e) { log(provider, opts.task, Math.round(performance.now() - t0), false, opts.buildId); markIfAuthError(provider, e); throw e; }
    const text = res.content.filter((b) => b.type === "text").map((b) => (b as Anthropic.TextBlock).text).join("");
    const ms = Math.round(performance.now() - t0);
    let parsed: unknown;
    try { parsed = JSON.parse(stripFences(text)); } catch { parsed = undefined; }
    const check = opts.schema.safeParse(parsed);
    log(provider, opts.task, ms, check.success, opts.buildId, res.usage);
    if (check.success) return { value: check.data, provider, model, ms };
    messages.push({ role: "assistant", content: text || "{}" });
    messages.push({ role: "user", content: `That JSON did not validate: ${check.error?.message.slice(0, 800) ?? "not JSON"}. Return the corrected JSON object only.` });
  }
  throw new Error(`${provider} output failed validation twice`);
}

/** Free-text generation (codegen returns an HTML fragment; JSON-escaping code is fragile). */
type TextOpts = { task: Task; system: string; messages: Anthropic.MessageParam[]; buildId?: string; maxTokens?: number };
type TextOut = { text: string; provider: Provider; model: string; ms: number; stop: string | null };
export async function generateText(opts: TextOpts): Promise<TextOut> {
  return withFallback(() => generateTextOnce(opts));
}
async function generateTextOnce(opts: TextOpts): Promise<TextOut> {
  if (!aiEnabled()) throw new GenerationDisabled("AI is off");
  const provider = route(opts.task);
  if (!provider) throw new NoProvider("No model key set (ANTHROPIC_API_KEY or VERDA_INFERENCE_API_KEY)");
  const client = clients()[provider]!;
  const model = modelFor(provider, opts.task);
  const t0 = performance.now();
  try {
    const res = await client.messages.create({
      model, max_tokens: opts.maxTokens ?? 12000,
      system: provider === "claude" ? [{ type: "text", text: opts.system, cache_control: { type: "ephemeral", ttl: "1h" } }] : opts.system,
      messages: opts.messages,
      ...(provider === "claude" && opts.task === "codegen" && process.env.MOD_FAST !== "0" ? { speed: "fast" as const } : {}),
    });
    const ms = Math.round(performance.now() - t0);
    log(provider, opts.task, ms, true, opts.buildId, res.usage);
    const text = res.content.filter((b) => b.type === "text").map((b) => (b as Anthropic.TextBlock).text).join("");
    return { text, provider, model, ms, stop: res.stop_reason };
  } catch (e) {
    log(provider, opts.task, Math.round(performance.now() - t0), false, opts.buildId);
    markIfAuthError(provider, e);
    throw e;
  }
}
