import fs from "node:fs";
import path from "node:path";
import { careerOpsRoot } from "@/lib/career-ops";

const FILE = ".devzard/api-keys.json";
const LEGACY = ".career-ops-web/api-keys.json";

export function keysPath() {
  return path.join(careerOpsRoot(), FILE);
}
function legacyPath() {
  return path.join(careerOpsRoot(), LEGACY);
}

export function readKeys() {
  for (const p of [keysPath(), legacyPath()]) {
    try {
      const raw = fs.readFileSync(p, "utf8");
      const j = JSON.parse(raw);
      if (j && typeof j === "object") return j;
    } catch {}
  }
  return {};
}

// env var names that each provider maps to
export const PROVIDER_ENV = {
  openai: "OPENAI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  google: "GEMINI_API_KEY",
  openrouter: "OPENROUTER_API_KEY",
};

export function writeKeys(patch) {
  const cur = readKeys();
  const next = { ...cur, ...patch };
  // delete empty
  for (const k of Object.keys(next)) if (!next[k]) delete next[k];
  const p = keysPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(next, null, 2) + "\n", "utf8");
  // also mirror to legacy for compat
  try {
    const lp = legacyPath();
    fs.mkdirSync(path.dirname(lp), { recursive: true });
    fs.writeFileSync(lp, JSON.stringify(next, null, 2) + "\n", "utf8");
  } catch {}
  return next;
}

export function maskedKeys() {
  const k = readKeys();
  const out = {};
  for (const [prov, val] of Object.entries(k)) {
    if (!val || typeof val !== "string") continue;
    out[prov] = val.length <= 8 ? "••••" : val.slice(0, 4) + "••••" + val.slice(-4);
  }
  return out;
}
