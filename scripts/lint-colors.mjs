// Fails if host/kit/sdk component files contain raw colours (hex/rgb/hsl). Colours must come from token roles (SPEC §4).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["apps/hosts/src", "packages/kit/src", "packages/sdk/src"];
// Token definitions + the theme engine itself (it computes colours) are allowed.
const allow = [/styles\.css$/, /sdk[\\/]src[\\/]theme(\.test)?\.ts$/, /\.test\.tsx?$/];
const bad = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const problems = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(p) && !allow.some((a) => a.test(p))) {
      readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        if (bad.test(line)) problems.push(`${p}:${i + 1}: ${line.trim().slice(0, 100)}`);
      });
    }
  }
};
for (const r of roots) walk(r);
if (problems.length) { console.error("Raw colours found (use token-role CSS variables):\n" + problems.join("\n")); process.exit(1); }
console.log("lint:colors ✓ no raw colours in components");
