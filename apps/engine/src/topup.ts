// Top-up: buy MOD credits with a CREEM checkout (test mode). Credit packs are CREEM products with a customerCredits
// feature (scripts/setup-creem.ts). On return the engine verifies the checkout: if CREEM already granted the credits
// it does nothing, otherwise it grants them once (idempotent per checkout), then pushes the new balance over SSE.
import { db } from "./db.ts";
import { publish } from "./events.ts";
import { api, balance, customerOf, grant } from "./adapters/creem.ts";

export const PACKS = { 1000: { externalId: "mod-credits-1000", label: "1,000 credits", price: "€10" }, 3000: { externalId: "mod-credits-3000", label: "3,000 credits", price: "€25" } } as const;
type PackSize = keyof typeof PACKS;

const productIds = new Map<string, string>();
async function productId(externalId: string) {
  if (productIds.has(externalId)) return productIds.get(externalId)!;
  const r = await api<{ items?: { id: string; external_id?: string }[] } | { id: string }[]>("GET", `/v1/products/search?external_id=${encodeURIComponent(externalId)}`);
  const items = Array.isArray(r) ? r : r.items ?? [];
  const id = items.find((p) => !("external_id" in p) || p.external_id === externalId)?.id;
  if (!id) throw new Error(`credit pack ${externalId} not found in CREEM (run npm run setup:creem)`);
  productIds.set(externalId, id);
  return id;
}

export async function createTopup(actor: string, size: number, returnUrl: string) {
  if (!(size in PACKS)) throw new Error("unknown pack");
  const pack = PACKS[size as PackSize];
  const requestId = `topup_${actor}_${crypto.randomUUID().slice(0, 8)}`;
  const r = await api<{ id: string; checkout_url: string }>("POST", "/v1/checkouts", {
    product_id: await productId(pack.externalId), request_id: requestId, units: 1,
    customer: { id: customerOf(actor) }, success_url: returnUrl, metadata: { actor, size: String(size), purpose: "mod-topup" },
  });
  // Baseline balance (stored in creem_tx_id) lets verify tell whether CREEM already granted the pack.
  db.prepare("insert into credit_events(id, epoch, actor_id, kind, amount, creem_tx_id, reference, idempotency_key, status, created_at) values(?, 0, ?, 'topup', ?, ?, ?, ?, 'pending', datetime('now'))")
    .run(crypto.randomUUID(), actor, size, `baseline:${await balance(actor)}`, r.id, requestId);
  return { url: r.checkout_url, checkoutId: r.id, pack: pack.label, price: pack.price };
}

export async function verifyTopup(actor: string, checkoutId: string) {
  const row = db.prepare("select amount, status, creem_tx_id from credit_events where kind = 'topup' and reference = ? and actor_id = ?").get(checkoutId, actor) as { amount: number; status: string; creem_tx_id: string | null } | undefined;
  if (!row) throw new Error("unknown checkout");
  if (row.status === "done") return { status: "done", granted: 0, balance: await balance(actor) };
  const c = await api<{ status: string; customer_credits?: unknown; order?: { status?: string } }>("GET", `/v1/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`);
  const paid = c.status === "completed" || c.order?.status === "paid";
  if (!paid) return { status: c.status, granted: 0, balance: await balance(actor) };
  // CREEM grants credits itself for customerCredits products (asynchronously). Wait briefly for that grant; only
  // grant ourselves if it never arrives (idempotent per checkout, so never twice).
  const baseline = Number(row.creem_tx_id?.replace("baseline:", "") ?? NaN);
  let granted = false;
  for (let i = 0; i < 8 && Number.isFinite(baseline); i++) {
    if ((await balance(actor)) >= baseline + row.amount) { granted = true; break; }
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (!granted && !c.customer_credits) await grant(actor, row.amount, checkoutId);
  db.prepare("update credit_events set status = 'done' where kind = 'topup' and reference = ?").run(checkoutId);
  const bal = await balance(actor);
  publish({ type: "credits.changed", actor, balance: bal });
  return { status: "done", granted: row.amount, balance: bal };
}
