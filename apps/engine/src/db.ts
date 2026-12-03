// SQLite via Node's built-in node:sqlite (no native build on Windows). Schema from SPEC §22 + epochs (§37 R2).
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { env } from "./env.ts";

mkdirSync(env.dataDir, { recursive: true });
export const db = new DatabaseSync(resolve(env.dataDir, "mod.sqlite"));
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

db.exec(`
create table if not exists meta(key text primary key, value text);
create table if not exists actors(id text, epoch int, name text, creem_customer_id text, creem_account_id text, created_at text,
  primary key(id, epoch));
create table if not exists hosts(id text primary key, profile_json text, design_md text, tokens_json text, profile_hash text, updated_at text);
create table if not exists threads(id text primary key, host_id text, title text);
create table if not exists thread_members(thread_id text, actor_id text, primary key(thread_id, actor_id));
create table if not exists messages(id text primary key, epoch int, thread_id text, from_actor text, type text, payload_json text,
  fallback_text text, module_digest text, created_at text);
create table if not exists intents(id text primary key, epoch int, actor_id text, host_id text, thread_id text, text text,
  decision_json text, answers_json text, spec_json text, spec_hash text, status text, created_at text);
create table if not exists builds(id text primary key, epoch int, intent_id text, actor_id text, spec_hash text, kind text, state text,
  speculative int default 0, quote_json text, debited int default 0, creem_tx_id text, reversal text default 'none',
  reversal_tx_id text, contract_json text, source text, bundle_sha text, test_report_json text, digest text,
  timings_json text, modes_json text, error text, created_at text, updated_at text);
create table if not exists artifacts(digest text primary key, partition text, kind text, capability_key text, title text,
  manifest_json text, bundle_sha text, pack_digest text, parent_digest text, root_digest text, creator_actor text,
  visibility text, published_at text);
create table if not exists compat(digest text, host_profile_hash text, ok int, report_json text, primary key(digest, host_profile_hash));
create table if not exists aliases(alias text, host_id text, digest text, partition text, primary key(alias, host_id));
create table if not exists entitlements(id text primary key, epoch int, subject_type text, subject_id text, digest text, seat_of text,
  granted_via text, status text, creem_tx_id text, created_at text, unique(epoch, subject_type, subject_id, digest));
create table if not exists installs(id text primary key, epoch int, actor_id text, host_id text, digest text, config_json text,
  created_at text, removed_at text);
create table if not exists assets(sha256 text primary key, mime text, bytes int, width int, height int, animated int, format text,
  source_url text, license_id text, attribution text, ingested_at text);
create table if not exists licenses(id text primary key, name text, url text, attribution_template text, verified_by text,
  evidence_url text, quote text);
create table if not exists mod_state(module_root text, scope_type text, scope_id text, key text, value_json text, updated_at text,
  primary key(module_root, scope_type, scope_id, key));
create table if not exists mod_events(id integer primary key, module_root text, thread_id text, topic text, data_json text, created_at text);
create table if not exists credit_events(id text primary key, epoch int, actor_id text, kind text, amount int, creem_tx_id text,
  reference text, idempotency_key text unique, status text, created_at text);
create table if not exists rewards(epoch int, installer_id text, digest text, creem_tx_id text, primary key(epoch, installer_id, digest));
create table if not exists webhook_events(id text primary key, type text, received_at text);
create table if not exists research_cache(key text primary key, kind text, response_json text, created_at text);
create table if not exists call_log(id integer primary key, adapter text, op text, ms int, tokens_in int, tokens_out int,
  cache_read int, mode text, build_id text, ok int, at text);
`);

export function getMeta(key: string): string | undefined {
  const row = db.prepare("select value from meta where key = ?").get(key) as { value: string } | undefined;
  return row?.value;
}
export function setMeta(key: string, value: string) {
  db.prepare("insert into meta(key, value) values(?, ?) on conflict(key) do update set value = excluded.value").run(key, value);
}

// Demo epoch: every reset starts a new epoch; idempotency keys are prefixed with it (§37 R2/R3).
export function currentEpoch(): number {
  const v = getMeta("epoch");
  if (v === undefined) { setMeta("epoch", "1"); return 1; }
  return Number(v);
}
export function nextEpoch(): number {
  const e = currentEpoch() + 1;
  setMeta("epoch", String(e));
  return e;
}
export const idemKey = (kind: string, ...parts: string[]) => `e${currentEpoch()}:${kind}:${parts.join(":")}`;

// AI OFF switch (§1, U7): adapters must check this before any model/research call.
export const aiEnabled = () => getMeta("ai_enabled") !== "0";
export const setAiEnabled = (on: boolean) => setMeta("ai_enabled", on ? "1" : "0");
