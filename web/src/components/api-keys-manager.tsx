"use client";

import { useEffect, useState } from "react";
import { Key, Eye, EyeOff, Check, Trash2, ExternalLink, Shield, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

const PROVIDERS = [
  { id: "openai", label: "OpenAI", hint: "sk-…", url: "https://platform.openai.com/api-keys", env: "OPENAI_API_KEY" },
  { id: "anthropic", label: "Anthropic", hint: "sk-ant-…", url: "https://console.anthropic.com/settings/keys", env: "ANTHROPIC_API_KEY" },
  { id: "google", label: "Google Gemini", hint: "AIza…", url: "https://aistudio.google.com/apikey", env: "GEMINI_API_KEY" },
  { id: "openrouter", label: "OpenRouter", hint: "sk-or-v1-…", url: "https://openrouter.ai/keys", env: "OPENROUTER_API_KEY" },
] as const;

export function ApiKeysManager({ perUser = false }: { perUser?: boolean } = {}) {
  const [masked, setMasked] = useState<Record<string, string>>({});
  const [has, setHas] = useState<Record<string, boolean>>({});
  const [viaEnv, setViaEnv] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch(perUser ? "/api/user/api-keys" : "/api/api-keys");
      const j = await r.json();
      setMasked(j.masked ?? {});
      setHas(j.has ?? {});
      setViaEnv(j.viaEnv ?? {});
    } catch { /* ignore */ }
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function saveProvider(id: string) {
    const val = (inputs[id] ?? "").trim();
    if (!val) return;
    setSaving(id);
    try {
      const r = await fetch(perUser ? "/api/user/api-keys" : "/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [id]: val }),
      });
      const j = await r.json();
      if (j.ok) {
        setInputs((s) => ({ ...s, [id]: "" }));
        setSaved(id);
        setTimeout(() => setSaved(null), 2000);
        await load();
      }
    } finally {
      setSaving(null);
    }
  }

  async function clearProvider(id: string) {
    setSaving(id);
    try {
      await fetch(`${perUser ? "/api/user/api-keys" : "/api/api-keys"}?provider=${id}`, { method: "DELETE" });
      await load();
    } finally { setSaving(null); }
  }

  if (loading) return <div className="flex items-center gap-2 py-4 text-sm text-muted"><Loader2 className="size-4 animate-spin" /> Loading keys…</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Key className="size-4 text-brand" /> API Keys — add from interface
          </h3>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
            You can now add keys here instead of editing <code className="rounded bg-surface-hover px-1 py-0.5 font-mono text-[11px]">.env</code>. Keys are stored locally in <code className="font-mono text-[11px]">.devzard/api-keys.json</code> and never leave your machine except to the provider you choose. Env file still works — it takes precedence.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
          <Shield className="size-3.5" /> Local-only
        </span>
      </div>

      <div className="grid gap-3">
        {PROVIDERS.map((p) => {
          const isHas = !!has[p.id];
          const isViaEnv = !!viaEnv[p.id];
          const isSaving = saving === p.id;
          const isSaved = saved === p.id;
          return (
            <div
              key={p.id}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                isHas ? "border-emerald-500/30 bg-emerald-500/[0.06]" : "border-border bg-surface/60",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">{p.label}</span>
                <div className="flex items-center gap-2">
                  {isViaEnv && (
                    <span className="rounded-full bg-surface-hover px-2 py-0.5 font-mono text-[10px] text-faint">via .env</span>
                  )}
                  {isHas ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <Check className="size-3" /> saved
                    </span>
                  ) : (
                    <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[11px] text-muted">not set</span>
                  )}
                </div>
              </div>

              {isHas && masked[p.id] && (
                <p className="mt-2 font-mono text-xs text-muted">
                  Current: <span className="text-foreground">{masked[p.id]}</span>
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={show[p.id] ? "text" : "password"}
                    value={inputs[p.id] ?? ""}
                    onChange={(e) => setInputs((s) => ({ ...s, [p.id]: e.target.value }))}
                    placeholder={p.hint}
                    autoComplete="off"
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 pr-9 font-mono text-sm outline-none placeholder:text-faint focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => ({ ...s, [p.id]: !s[p.id] }))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-faint hover:text-foreground"
                    aria-label={show[p.id] ? "Hide" : "Show"}
                  >
                    {show[p.id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => void saveProvider(p.id)}
                  disabled={!inputs[p.id]?.trim() || isSaving}
                  className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#00C7E8] px-4 py-2 text-sm font-semibold text-[#04131A] shadow-[0_2px_10px_rgba(0,199,232,0.2)] transition hover:bg-[#0AE6FF] disabled:opacity-40"
                >
                  {isSaving ? <Loader2 className="size-4 animate-spin" /> : isSaved ? <Check className="size-4" /> : null}
                  <span className="ml-1.5">{isSaved ? "Saved" : "Save"}</span>
                </button>
                {isHas && (
                  <button
                    type="button"
                    onClick={() => void clearProvider(p.id)}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-faint hover:bg-surface-hover hover:text-foreground"
                    title="Remove"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[11px] text-faint">{p.env}</span>
                <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand hover:underline">
                  Get key <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <p className="rounded-lg bg-[#00C7E8]/10 px-3 py-2 text-xs leading-relaxed text-muted dark:bg-[#00C7E8]/[0.08]">
        <span className="font-medium text-foreground">Tip:</span> Add at least <span className="font-mono text-[11px]">one</span> key above to enable <span className="font-medium">AI polish</span> in the CV Maker. Without a key, CVs are still generated locally from your answers — no AI needed.
      </p>
    </div>
  );
}
