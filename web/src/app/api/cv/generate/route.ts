import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { careerOpsRoot } from "@/lib/career-ops";
import { buildCvMarkdown } from "@/lib/cv-templates.mjs";
import { readKeys } from "@/lib/api-keys-store.mjs";
import { atomicWrite, atomicWriteWithBackup } from "@/lib/core/safe-write";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cvPath() {
  return path.join(careerOpsRoot(), "cv.md");
}

function getUserKeysFromRequest(req: Request): Record<string, string> {
  try {
    const cookie = req.headers.get("cookie") || "";
    const match = cookie.match(/(?:^|;\s*)devzard_token=([^;]+)/);
    if (!match) return {};
    const token = decodeURIComponent(match[1]);
    // lazy import to avoid cycle — auth-store is CJS mjs
    // we inline verify here minimally: HMAC check via auth-store verifyToken
    const { verifyToken, getUserById } = require("@/lib/auth-store.mjs") as { verifyToken: (t: string)=> { id: string }|null; getUserById: (id:string)=> { apiKeys?: Record<string,string> }|null };
    const payload = verifyToken(token);
    if (!payload) return {};
    const user = getUserById(payload.id);
    return (user?.apiKeys as Record<string,string>) || {};
  } catch { return {}; }
}

async function polishWithAI(markdown: string, data: Record<string, unknown>): Promise<string | null> {
  // Try OpenAI-compatible endpoint using stored keys. Priority: per-user > global > env
  const keys = readKeys();
  const mergedKeys = keys;
  const envKeys: Record<string, string> = {
    openai: process.env.OPENAI_API_KEY || mergedKeys.openai || "",
    openrouter: process.env.OPENROUTER_API_KEY || mergedKeys.openrouter || "",
    anthropic: process.env.ANTHROPIC_API_KEY || mergedKeys.anthropic || "",
    google: process.env.GEMINI_API_KEY || mergedKeys.google || "",
  };

  let customApi: { baseUrl: string; apiKey: string; model: string } | null = null;
  try {
    const { listCustomApis } = await import("@/lib/custom-apis-store.mjs");
    const customs = listCustomApis().filter((a: { enabled?: boolean; baseUrl: string }) => a.enabled !== false && a.baseUrl);
    if (customs.length) customApi = { baseUrl: customs[0].baseUrl, apiKey: customs[0].apiKey, model: customs[0].model };
  } catch {}
  const openaiKey = envKeys.openai || envKeys.openrouter || customApi?.apiKey || "";
  if (openaiKey) {
    const baseUrl = customApi?.baseUrl || process.env.OPENAI_BASE_URL || (envKeys.openrouter ? "https://openrouter.ai/api/v1" : "https://api.openai.com/v1");
    const model = customApi?.model || process.env.OPENAI_MODEL || process.env.CAREER_OPS_MODEL || "gpt-4o-mini";
    try {
      const r = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
          ...(envKeys.openrouter ? { "HTTP-Referer": "https://devzard.local", "X-Title": "Devzard CV Maker" } : {}),
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content:
                "You are a professional CV writer. Polish the provided CV markdown: improve phrasing, use strong action verbs, quantifiable impact, keep ALL facts (do not invent), keep the same markdown structure and headings. Return ONLY the polished markdown, no preamble.",
            },
            { role: "user", content: `CV to polish:\n\n${markdown}\n\nCandidate data: ${JSON.stringify(data).slice(0, 4000)}` },
          ],
          temperature: 0.4,
          max_tokens: 4000,
        }),
      });
      if (!r.ok) {
        const t = await r.text().catch(() => "");
        console.error("[cv:generate] AI polish failed", r.status, t.slice(0, 500));
        return null;
      }
      const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
      const content = j.choices?.[0]?.message?.content?.trim();
      if (content) return content;
    } catch (e) {
      console.error("[cv:generate] AI error", e);
      return null;
    }
  }
  // Google Gemini fallback
  const googleKey = envKeys.google;
  if (googleKey) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${googleKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Polish this CV markdown — improve phrasing, keep facts, keep structure, return ONLY markdown:\n\n${markdown}` }] }],
        }),
      });
      if (!r.ok) return null;
      const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const t = j.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (t) return t;
    } catch {
      return null;
    }
  }
  return null;
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "bad json" }, { status: 400 });

  const useAI = body.useAI === true;
  const save = body.save !== false; // default save to cv.md
  const data = (body.data as Record<string, unknown>) ?? body;

  // Basic validation
  if (!data.fullName && !(data as { full_name?: string }).full_name) {
    return NextResponse.json({ error: "fullName is required" }, { status: 400 });
  }

  // Normalize: support both camelCase and snake_case from form
  const normalized = {
    fullName: (data.fullName as string) || (data as { full_name?: string }).full_name || "",
    title: (data.title as string) || "",
    email: (data.email as string) || "",
    phone: (data.phone as string) || "",
    location: (data.location as string) || "",
    linkedin: (data.linkedin as string) || "",
    website: (data.website as string) || (data as { portfolio_url?: string }).portfolio_url || "",
    github: (data.github as string) || "",
    summary: (data.summary as string) || "",
    experiences: (data.experiences as unknown[]) || [],
    education: (data.education as unknown[]) || [],
    skills: (data.skills as unknown[]) || [],
    projects: (data.projects as unknown[]) || [],
    templateId: (data.templateId as string) || "devzard-clean",
  };

  let markdown = buildCvMarkdown(normalized);

  let polished: string | null = null;
  if (useAI) {
    polished = await polishWithAI(markdown, normalized);
    if (polished) markdown = polished;
  }

  if (save) {
    try {
      fs.mkdirSync(path.dirname(cvPath()), { recursive: true });
      const exists = fs.existsSync(cvPath());
      if (exists) atomicWriteWithBackup(cvPath(), markdown);
      else atomicWrite(cvPath(), markdown);
      // Also store versioned copy in Documents (output) for download history
      try {
        const outDir = path.join(careerOpsRoot(), "output");
        fs.mkdirSync(outDir, { recursive: true });
        const ts = new Date().toISOString().slice(0,19).replace(/[:T]/g,"-");
        const safeName = (normalized.fullName as string).toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,24) || "cv";
        const filename = `cv-${safeName}-${ts}.md`;
        const docPath = path.join(outDir, filename);
        fs.writeFileSync(docPath, markdown, "utf8");
        // Also write a tiny pdf placeholder marker so Documents (which lists PDFs) can surface it — we store .md sidecar
        // Documents currently lists PDFs, but we also list .md via a simple addition: create a matching .pdf dummy if needed
        // Instead, rely on Documents enhancement below to show .md files too
      } catch {}
    } catch (e) {
      console.error("[cv:generate] save failed", e);
      return NextResponse.json({ error: "save failed", markdown, polished: !!polished }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, markdown, polished: !!polished, usedAI: useAI && !!polished });
}
