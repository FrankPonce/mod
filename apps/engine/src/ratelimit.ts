// Rate limits for the public URL (issue #1): sliding windows in memory, keyed by actor first (judges at a venue
// often share one IP), with a looser per-IP ceiling and a global spend guard on builds. Admin token bypasses.
type Rule = { key: string; limit: number; windowMs: number };
const hits = new Map<string, number[]>();

export const LIMITS = {
  build: { actor: [6, 10 * 60_000], ip: [20, 10 * 60_000], global: [80, 60 * 60_000] },
  ask: { actor: [30, 10 * 60_000], ip: [120, 10 * 60_000] },
  message: { ip: [120, 60_000] },
} as const;

/** Returns null when allowed (and records the hit), or seconds until the earliest retry. */
export function take(rules: Rule[]): number | null {
  const now = Date.now();
  let wait = 0;
  for (const r of rules) {
    const list = (hits.get(r.key) ?? []).filter((t) => now - t < r.windowMs);
    hits.set(r.key, list);
    if (list.length >= r.limit) wait = Math.max(wait, Math.ceil((list[0]! + r.windowMs - now) / 1000));
  }
  if (wait > 0) return wait;
  for (const r of rules) hits.get(r.key)!.push(now);
  return null;
}

export function rulesFor(kind: "build" | "ask" | "message", ip: string, actor?: string): Rule[] {
  const l = LIMITS[kind] as Partial<Record<"actor" | "ip" | "global", readonly [number, number]>>;
  const rules: Rule[] = [];
  if (l.actor && actor) rules.push({ key: `${kind}:a:${actor}`, limit: l.actor[0], windowMs: l.actor[1] });
  if (l.ip) rules.push({ key: `${kind}:ip:${ip}`, limit: l.ip[0], windowMs: l.ip[1] });
  if (l.global) rules.push({ key: `${kind}:all`, limit: l.global[0], windowMs: l.global[1] });
  return rules;
}

/** Client IP behind Railway's proxy (first X-Forwarded-For hop), else a constant. */
export const clientIp = (h: (k: string) => string | undefined) => (h("x-forwarded-for")?.split(",")[0]?.trim() || h("x-real-ip") || "local");
