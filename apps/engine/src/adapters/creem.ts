// CREEM adapter (SPEC §19). Test mode only. Every call is logged to call_log; keys never logged.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { db, idemKey, currentEpoch } from "../db.ts";
import { env } from "../env.ts";

const BASE = "https://test-api.creem.io";

function log(op: string, ms: number, ok: boolean) {
  db.prepare("insert into call_log(adapter, op, ms, ok, mode, at) values('creem', ?, ?, ?, 'live', datetime('now'))").run(op, ms, ok ? 1 : 0);
}

export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const t0 = performance.now();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "x-api-key": process.env.CREEM_API_KEY ?? "", "Content-Type": "application/json", "User-Agent": "mod-hack/1.0" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  log(`${method} ${path.replace(/[a-z]{3}_[A-Za-z0-9]+/g, ":id")}`, Math.round(performance.now() - t0), res.ok);
  if (!res.ok) {
    const err = new Error(`CREEM ${res.status}: ${text.slice(0, 240)}`) as Error & { status: number; code?: string };
    err.status = res.status;
    try { err.code = JSON.parse(text)?.error?.code; } catch { /* ignore */ }
    throw err;
  }
  return (text ? JSON.parse(text) : {}) as T;
}

// ----- actor → CREEM account mapping (setup-creem writes data/creem-actors.json) -----
type ActorMap = { epoch: number; actors: Record<string, { customerId: string; accountId: string }> };
function actorMap(): ActorMap | null {
  const f = resolve(env.dataDir, "creem-actors.json");
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as ActorMap) : null;
}
export function customerOf(actor: string): string {
  const c = actorMap()?.actors[actor]?.customerId;
  if (!c) throw new Error(`no CREEM customer for actor '${actor}'`);
  return c;
}
export function accountOf(actor: string): string {
  const a = actorMap()?.actors[actor]?.accountId;
  if (!a) throw new Error(`no CREEM account for actor '${actor}' — run npm run setup:creem`);
  return a;
}
/** Demo reset: fresh customers + credit accounts for a new epoch (persistent house/dev accounts are untouched). */
export async function createActors(epoch: number, balances: Record<string, number>) {
  const actors: ActorMap["actors"] = {};
  // Each deployment gets its own customer namespace (local and Railway share one CREEM sandbox).
  const ns = process.env.RAILWAY_SERVICE_ID ? `r${process.env.RAILWAY_SERVICE_ID.slice(0, 6)}` : "";
  const make = async (name: string, bal: number, salt = "") => {
    const c = await api<{ id: string }>("POST", "/v1/customers", { email: `${name}+${ns}e${epoch}${salt}@example.com` });
    const a = await api<{ id: string }>("POST", "/v1/customer-credits/accounts", { customer_id: c.id, name: "mod", unit_label: "credits", initial_balance: String(bal) });
    return { customerId: c.id, accountId: a.id };
  };
  await Promise.all(Object.entries(balances).map(async ([name, bal]) => {
    // A customer that already has an account (e.g. a wiped database replaying an old epoch) gets a fresh, salted one.
    actors[name] = await make(name, bal).catch((e: Error) => {
      if (!/account_name_conflict|409/.test(e.message)) throw e;
      return make(name, bal, `-${Date.now().toString(36)}`);
    });
  }));
  writeFileSync(resolve(env.dataDir, "creem-actors.json"), JSON.stringify({ epoch, actors }, null, 2));
  return actors;
}
export const houseAccount = () => process.env.CREEM_ACCOUNT_HOUSE!;
// Each host's developer account comes from CREEM_ACCOUNT_DEV_<HOST_ID>; hosts without one send that share to the house.
export const devAccount = (host: string): string | undefined => process.env[`CREEM_ACCOUNT_DEV_${host.toUpperCase().replace(/-/g, "_")}`];

type Tx = { id: string; reversal_of?: string | null; entries: { account_id: string; side: "debit" | "credit"; amount: string }[] };

export async function balance(actor: string): Promise<number> {
  const r = await api<{ balance: string }>("GET", `/v1/customer-credits/accounts/${accountOf(actor)}/balance`);
  return Number(r.balance);
}

function record(actor: string, kind: string, amount: number, tx: Tx | null, reference: string, key: string, status: string) {
  db.prepare(`insert or ignore into credit_events(id, epoch, actor_id, kind, amount, creem_tx_id, reference, idempotency_key, status, created_at)
    values(?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`).run(crypto.randomUUID(), currentEpoch(), actor, kind, amount, tx?.id ?? null, reference, key, status);
}

/** Debit before paid work. Replaying the same key returns the original transaction (CREEM idempotency). */
export async function debit(actor: string, amount: number, reference: string, keyParts: string[]) {
  const key = idemKey("debit", ...keyParts);
  const tx = await api<Tx>("POST", `/v1/customer-credits/accounts/${accountOf(actor)}/debit`, {
    amount: String(amount), reference, idempotency_key: key,
  });
  record(actor, "debit", -amount, tx, reference, key, "done");
  return tx;
}

/** Grant credits (admin top-up for testing; test mode only). */
export async function grant(actor: string, amount: number, reference: string) {
  const key = idemKey("grant", actor, reference);
  const tx = await api<Tx>("POST", `/v1/customer-credits/accounts/${accountOf(actor)}/credit`, { amount: String(amount), reference, idempotency_key: key });
  record(actor, "grant", amount, tx, reference, key, "done");
  return tx;
}

/** Guarded reversal (§19.6): reverse has no idempotency key, so never reverse twice. */
export async function reverse(actor: string, txId: string, reference: string) {
  const done = db.prepare("select 1 from credit_events where kind = 'reverse' and reference = ? and status = 'done'").get(reference);
  if (done) return null;
  const tx = await api<Tx>("POST", `/v1/customer-credits/accounts/${accountOf(actor)}/reverse`, { transaction_id: txId });
  record(actor, "reverse", 0, tx, reference, idemKey("reverse", txId), "done");
  return tx;
}

/** One atomic balanced transaction: installer pays, creator + host developer + house are credited (U4). */
export async function inheritTransaction(opts: {
  installer: string; creator: string | null; host: string; reference: string; keyParts: string[];
  split: { creator: number; hostDev: number; parent: number; house: number }; price: number;
}) {
  const entries = [{ account_id: accountOf(opts.installer), side: "debit", amount: String(opts.price) }];
  if (opts.creator && opts.split.creator > 0) entries.push({ account_id: accountOf(opts.creator), side: "credit", amount: String(opts.split.creator) });
  const dev = devAccount(opts.host);
  if (dev && opts.split.hostDev > 0) entries.push({ account_id: dev, side: "credit", amount: String(opts.split.hostDev) });
  const houseAmt = opts.split.house + (opts.creator ? 0 : opts.split.creator) + opts.split.parent + (dev ? 0 : opts.split.hostDev);
  if (houseAmt > 0) entries.push({ account_id: houseAccount(), side: "credit", amount: String(houseAmt) });
  const key = idemKey("inherit", ...opts.keyParts);
  const tx = await api<Tx>("POST", "/v1/customer-credits/transactions", { reference: opts.reference, idempotency_key: key, entries });
  record(opts.installer, "inherit", -opts.price, tx, opts.reference, key, "done");
  return { tx, entries: entries.length };
}
