// Generic chat backend for messaging hosts: threads by member pair, messages pushed over SSE (msg.new).
import type { ChatMessage } from "@mod/contract";
import { db, currentEpoch } from "./db.ts";
import { publish } from "./events.ts";

export const dmThread = (a: string, b: string) => `dm:${[a, b].sort().join(":")}`;

export function listMessages(threadId: string): ChatMessage[] {
  const rows = db.prepare("select * from messages where epoch = ? and thread_id = ? order by created_at, rowid").all(currentEpoch(), threadId) as
    { id: string; thread_id: string; from_actor: string; type: string; payload_json: string | null; fallback_text: string; module_digest: string | null; created_at: string }[];
  return rows.map((r) => ({ id: r.id, threadId: r.thread_id, from: r.from_actor, type: r.type, text: r.fallback_text, payload: r.payload_json ? JSON.parse(r.payload_json) : null, moduleDigest: r.module_digest, at: r.created_at }));
}

export function sendMessage(m: { threadId: string; from: string; type?: string; text: string; payload?: Record<string, unknown> | null; moduleDigest?: string | null }): ChatMessage {
  const msg: ChatMessage = {
    id: crypto.randomUUID(), threadId: m.threadId, from: m.from, type: m.type ?? "text", text: m.text.slice(0, 2000),
    payload: m.payload ?? null, moduleDigest: m.moduleDigest ?? null, at: new Date().toISOString(),
  };
  db.prepare("insert into messages(id, epoch, thread_id, from_actor, type, payload_json, fallback_text, module_digest, created_at) values(?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(msg.id, currentEpoch(), msg.threadId, msg.from, msg.type, msg.payload ? JSON.stringify(msg.payload) : null, msg.text, msg.moduleDigest, msg.at);
  publish({ type: "msg.new", threadId: msg.threadId, message: msg });
  return msg;
}
