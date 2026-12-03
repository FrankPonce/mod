// Registry, installs and digests (SPEC §11.3–11.5, §12). Content-addressed artifacts; partitions seed|demo (§37 R4).
import { createHash } from "node:crypto";
import type { ModManifest } from "@mod/contract";
import { db, currentEpoch } from "./db.ts";

/** RFC 8785-style canonical JSON (sorted keys) → SHA-256 digest. */
export function canonical(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  return `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}`;
}
export const digestOf = (m: unknown) => createHash("sha256").update(canonical(m)).digest("hex");

export type Artifact = { digest: string; kind: string; capability_key: string; title: string; manifest_json: string; creator_actor: string; partition: string; published_at: string };

export function publish(manifest: ModManifest, creator: string, partition: "seed" | "demo" = "demo"): string {
  const digest = digestOf(manifest);
  db.prepare(`insert into artifacts(digest, partition, kind, capability_key, title, manifest_json, root_digest, creator_actor, visibility, published_at)
    values(?, ?, ?, ?, ?, ?, ?, ?, 'registry', datetime('now'))
    on conflict(digest) do update set visibility = 'registry', creator_actor = excluded.creator_actor, published_at = excluded.published_at`).run(
    digest, partition, manifest.kind, manifest.capabilityKey, manifest.title, JSON.stringify(manifest), digest, creator);
  return digest;
}

export function findByCapability(capabilityKey: string): Artifact | undefined {
  return db.prepare("select * from artifacts where capability_key = ? and visibility = 'registry' order by published_at desc limit 1").get(capabilityKey) as Artifact | undefined;
}
export const getArtifact = (digest: string) => db.prepare("select * from artifacts where digest = ?").get(digest) as Artifact | undefined;

export function install(actor: string, host: string, digest: string, via: "invent" | "registry" | "gift") {
  const existing = db.prepare("select id from installs where epoch = ? and actor_id = ? and host_id = ? and digest = ? and removed_at is null")
    .get(currentEpoch(), actor, host, digest) as { id: string } | undefined;
  if (existing) return existing.id;
  const id = crypto.randomUUID();
  db.prepare("insert into installs(id, epoch, actor_id, host_id, digest, config_json, created_at) values(?, ?, ?, ?, ?, ?, datetime('now'))")
    .run(id, currentEpoch(), actor, host, digest, JSON.stringify({ via }));
  return id;
}

export function installsFor(actor: string, host: string) {
  const rows = db.prepare(`select i.id, i.digest, i.config_json, a.manifest_json from installs i join artifacts a on a.digest = i.digest
    where i.epoch = ? and i.actor_id = ? and i.host_id = ? and i.removed_at is null order by i.created_at, i.rowid`).all(currentEpoch(), actor, host) as
    { id: string; digest: string; config_json: string; manifest_json: string }[];
  return rows.map((r) => ({ id: r.id, digest: r.digest, via: JSON.parse(r.config_json).via as string, manifest: JSON.parse(r.manifest_json) as ModManifest }));
}

export const isCreator = (actor: string, digest: string) => getArtifact(digest)?.creator_actor === actor;
