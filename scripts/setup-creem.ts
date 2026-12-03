// npm run setup:creem — idempotent CREEM test-mode setup (SPEC §19.1, §37 R2/R7).
// 1) creates a keyless sandbox store if CREEM_API_KEY is missing (key + claim token go ONLY to .env.local)
// 2) upserts credit-pack products by external_id
// 3) creates house + host-developer customers/accounts (persist) and demo actors for the current epoch
// Never prints secrets.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const envPath = resolve(root, ".env.local");
if (existsSync(envPath)) process.loadEnvFile(envPath);

const BASE = "https://test-api.creem.io";
const UA = "mod-hack/1.0";

function setEnv(key: string, value: string) {
  const text = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  const re = new RegExp(`^${key}=.*$`, "m");
  writeFileSync(envPath, re.test(text) ? text.replace(re, `${key}=${value}`) : `${text}${text.endsWith("\n") || !text ? "" : "\n"}${key}=${value}\n`);
  process.env[key] = value;
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "x-api-key": process.env.CREEM_API_KEY!, "Content-Type": "application/json", "User-Agent": UA },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : {}) as T;
}

async function ensureSandbox() {
  if (process.env.CREEM_API_KEY) { console.log("✓ CREEM_API_KEY already set (sandbox reused)"); return; }
  const res = await fetch(`${BASE}/v1/sandboxes`, { method: "POST", headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`sandbox creation failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  const s = (await res.json()) as { apiKey: string; storeId: string; claimToken: string; claimUrl: string; expiresAt: string };
  setEnv("CREEM_API_KEY", s.apiKey);
  setEnv("CREEM_STORE_ID", s.storeId);
  setEnv("CREEM_CLAIM_TOKEN", s.claimToken);
  setEnv("CREEM_SANDBOX_EXPIRES_AT", s.expiresAt);
  console.log(`✓ sandbox created (store ${s.storeId}); key + claim token saved to .env.local; claim at ${s.claimUrl} before ${s.expiresAt}`);
}

type Product = { id: string; name: string };
async function upsertProduct(externalId: string, body: Record<string, unknown>) {
  const p = await api<Product>("POST", "/v1/products", { external_id: externalId, ...body });
  console.log(`✓ product ${externalId} → ${p.id}`);
  return p.id;
}

type Customer = { id: string };
type Account = { id: string };
async function customerWithAccount(email: string, initial: number) {
  const c = await api<Customer>("POST", "/v1/customers", { email });
  const a = await api<Account>("POST", "/v1/customer-credits/accounts", {
    customer_id: c.id, name: "mod", unit_label: "credits", ...(initial > 0 ? { initial_balance: String(initial) } : {}),
  });
  return { customerId: c.id, accountId: a.id };
}

async function main() {
  await ensureSandbox();

  const credits = (amount: string) => [{ type: "customerCredits", description: `${amount} MOD credits`,
    customer_credits: { amount, unit_label: "credits", bucket_name: "mod" } }];
  const p1000 = await upsertProduct("mod-credits-1000", { name: "MOD credits · 1,000", description: "1,000 credits to invent and inherit mods.",
    price: 1000, currency: "EUR", billing_type: "onetime", features: credits("1000") });
  const p3000 = await upsertProduct("mod-credits-3000", { name: "MOD credits · 3,000", description: "3,000 credits (best value).",
    price: 2500, currency: "EUR", billing_type: "onetime", features: credits("3000") });
  setEnv("CREEM_PRODUCT_CREDITS_1000", p1000);
  setEnv("CREEM_PRODUCT_CREDITS_3000", p3000);

  // Persistent parties (never reset): MOD house, host developers (U4).
  if (!process.env.CREEM_ACCOUNT_HOUSE) {
    for (const [key, email] of [["HOUSE", "house@example.com"], ["DEV_PURR", "purr-dev@example.com"], ["DEV_PALABRA", "palabra-dev@example.com"]] as const) {
      const r = await customerWithAccount(email, 0);
      setEnv(`CREEM_ACCOUNT_${key}`, r.accountId);
      console.log(`✓ ${email} account ready`);
    }
  } else console.log("✓ house + developer accounts already exist");

  // Demo actors for epoch 1 (demo:reset creates fresh ones per epoch).
  const epoch = 1;
  const actors = { leo: 150, mia: 50, sam: 100 } as const;
  const out: Record<string, { customerId: string; accountId: string }> = {};
  const file = resolve(root, "data", "creem-actors.json");
  if (!existsSync(file)) {
    for (const [name, bal] of Object.entries(actors)) {
      out[name] = await customerWithAccount(`${name}+e${epoch}@example.com`, bal);
      console.log(`✓ ${name} (epoch ${epoch}) with ${bal} credits`);
    }
    writeFileSync(file, JSON.stringify({ epoch, actors: out }, null, 2));
  } else console.log("✓ demo actors already created (data/creem-actors.json)");

  const leo = JSON.parse(readFileSync(file, "utf8")).actors.leo.accountId as string;
  const bal = await api<{ balance: string }>("GET", `/v1/customer-credits/accounts/${leo}/balance`);
  console.log(`✓ smoke: Leo balance = ${bal.balance} credits`);
}

main().catch((e) => { console.error("✗", e.message); appendFileSync(resolve(root, "data", "setup-creem.log"), `${new Date().toISOString()} ${e.message}\n`); process.exit(1); });
