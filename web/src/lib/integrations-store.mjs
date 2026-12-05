import fs from "node:fs";
import path from "node:path";
import { careerOpsRoot } from "@/lib/career-ops";

const FILE = ".devzard/integrations.json";
const LEGACY = ".career-ops-web/integrations.json";

export const INTEGRATIONS = {
  gmail: {
    label: "Gmail",
    description: "Sync job alerts, interview invites & tracker updates from your inbox",
    scopes: ["gmail.readonly", "gmail.labels"],
    env: "GMAIL_TOKEN_JSON",
  },
  notion: {
    label: "Notion",
    description: "Sync tracker → Notion database, keep pipeline in sync",
    scopes: ["notion:read", "notion:write"],
    env: "NOTION_API_KEY",
  },
  drive: {
    label: "Google Drive",
    description: "Auto-save generated CVs & reports to Drive",
    scopes: ["drive.file"],
    env: "GOOGLE_DRIVE_TOKEN",
  },
  google_oauth: {
    label: "Google OAuth",
    description: "Sign in with Google — OAuth 2.0 (Client ID/Secret). Used for Gmail & Drive auth.",
    scopes: ["openid", "email", "profile", "https://www.googleapis.com/auth/gmail.readonly"],
    env: "GOOGLE_CLIENT_ID",
  },
};

function filePath() {
  return path.join(careerOpsRoot(), FILE);
}
function legacyPath() {
  return path.join(careerOpsRoot(), LEGACY);
}

export function readIntegrations() {
  for (const p of [filePath(), legacyPath()]) {
    try {
      const j = JSON.parse(fs.readFileSync(p, "utf8"));
      if (j && typeof j === "object") return j;
    } catch {}
  }
  return {};
}

export function writeIntegration(provider, patch) {
  const cur = readIntegrations();
  const entry = cur[provider] || {};
  const next = { ...cur, [provider]: { ...entry, ...patch, updatedAt: new Date().toISOString() } };
  if (patch === null) delete next[provider];
  const p = filePath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(next, null, 2) + "\n", "utf8");
  return next;
}

export function integrationStatus(provider) {
  const all = readIntegrations();
  const entry = all[provider];
  if (!entry || !entry.connected) return { connected: false, viaEnv: !!process.env[INTEGRATIONS[provider]?.env] };
  return { connected: !!entry.connected, viaEnv: false, ...entry };
}
