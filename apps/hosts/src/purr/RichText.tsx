// Purr's rich-text renderer (enabled by the "messages.formatting" setting). Builds React elements, never HTML,
// so message text can't inject markup. Supports **bold**, __bold__, *italic*, _italic_, `code`, ~~strike~~.
import type { ReactNode } from "react";

const RULES: [RegExp, (inner: ReactNode, key: number) => ReactNode][] = [
  [/`([^`]+)`/, (t, k) => <code key={k} className="rounded bg-surface2 px-1 font-mono text-[0.9em]">{t}</code>],
  [/\*\*([^*]+)\*\*|__([^_]+)__/, (t, k) => <strong key={k}>{t}</strong>],
  [/~~([^~]+)~~/, (t, k) => <s key={k}>{t}</s>],
  [/\*([^*]+)\*|_([^_]+)_/, (t, k) => <em key={k}>{t}</em>],
];

function render(text: string, depth = 0): ReactNode[] {
  if (depth > 4 || !text) return [text];
  let best: { i: number; m: RegExpExecArray; f: (typeof RULES)[number][1] } | null = null;
  for (const [re, f] of RULES) {
    const m = re.exec(text);
    if (m && (!best || m.index < best.m.index)) best = { i: m.index, m, f };
  }
  if (!best) return [text];
  const inner = best.m[1] ?? best.m[2] ?? "";
  const isCode = best.m[0].startsWith("`");
  return [
    text.slice(0, best.i),
    best.f(isCode ? inner : render(inner, depth + 1), depth * 1000 + best.i),
    ...render(text.slice(best.i + best.m[0].length), depth),
  ];
}

export function RichText({ text }: { text: string }) {
  return <>{render(text)}</>;
}
