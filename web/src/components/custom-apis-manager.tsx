"use client";

import { useEffect, useState } from "react";
import { PlugZap, Plus, Trash2, Eye, EyeOff, Server, TestTube, Loader2, ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";

type Api = { id: string; name: string; baseUrl: string; model: string; apiKey: string; enabled?: boolean };

export function CustomApisManager() {
  const [apis, setApis] = useState<Api[]>([]);
  const [loading, setLoading] = useState(true);
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", baseUrl: "", model: "", apiKey: "" });

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/custom-apis");
      const j = await r.json();
      setApis(j.apis || []);
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function add() {
    if (!form.name || !form.baseUrl) return;
    setBusy("add");
    try {
      await fetch("/api/custom-apis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      setForm({ name: "", baseUrl: "", model: "", apiKey: "" });
      await load();
    } finally { setBusy(null); }
  }

  async function remove(id: string) {
    setBusy(id);
    try {
      await fetch(`/api/custom-apis?id=${id}`, { method: "DELETE" });
      await load();
    } finally { setBusy(null); }
  }

  async function test(api: Api) {
    setBusy(api.id);
    try {
      const r = await fetch("/api/custom-apis", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(api) });
      const j = await r.json();
      alert(j.ok ? `✅ Connected (${j.status})\n${j.preview.slice(0, 300)}` : `❌ Failed (${j.status || j.error})\n${j.preview || j.error}`);
    } finally { setBusy(null); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-xl border border-[#00C7E8]/20 bg-[#00C7E8]/5 p-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-[#00C7E8] text-[#04131A]"><PlugZap className="size-5" /></div>
        <div>
          <h3 className="text-sm font-bold text-foreground">Custom APIs — like VS Code Cline</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">Add any OpenAI-compatible endpoint (OpenRouter, LiteLLM, Ollama <code>http://localhost:11434/v1</code>, LM Studio, vLLM, Together, Groq). Like Cline’s “OpenAI Compatible” provider: base URL + model + API key. Saved in <code className="rounded bg-black/5 px-1 py-0.5">.devzard/custom-apis.json</code>.</p>
          <a href="https://docs.litellm.ai/docs/providers/openai_compatible" target="_blank" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#00A8C5] hover:underline">Cline docs <ExternalLink className="size-3" /></a>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Plus className="size-4 text-[#00C7E8]" /> Add Custom API</h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1"><span className="text-xs font-medium text-muted">Name *</span><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My Ollama / OpenRouter" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" /></label>
          <label className="space-y-1"><span className="text-xs font-medium text-muted">Base URL *</span><input value={form.baseUrl} onChange={e => setForm({ ...form, baseUrl: e.target.value })} placeholder="https://api.openai.com/v1 or http://localhost:11434/v1" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" /></label>
          <label className="space-y-1"><span className="text-xs font-medium text-muted">Model</span><input value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="gpt-4o-mini / llama3 / mistral" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" /></label>
          <label className="space-y-1"><span className="text-xs font-medium text-muted">API Key</span><div className="flex gap-2"><input type={showKey["new"] ? "text" : "password"} value={form.apiKey} onChange={e => setForm({ ...form, apiKey: e.target.value })} placeholder="sk-... (empty for Ollama)" className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm" /><button type="button" onClick={() => setShowKey(s => ({ ...s, new: !s["new"] }))} className="rounded-lg border px-2">{showKey["new"] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></label>
        </div>
        <button onClick={add} disabled={busy === "add" || !form.name || !form.baseUrl} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#00C7E8] px-5 py-2.5 text-sm font-semibold text-[#04131A] hover:bg-[#0AE6FF] disabled:opacity-50">{busy === "add" ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Add Endpoint</button>
        <p className="mt-2 text-xs text-faint">Leave API Key empty for local Ollama/LM Studio. Base URL must end with <code>/v1</code> for OpenAI compat.</p>
      </div>

      {loading ? <div className="py-8 text-center text-sm text-muted"><Loader2 className="mx-auto size-5 animate-spin" /></div> : apis.length === 0 ? <div className="rounded-xl border border-dashed bg-surface/50 py-8 text-center"><Server className="mx-auto size-8 text-faint" /><p className="mt-2 text-sm font-medium text-muted">No custom APIs yet</p><p className="text-xs text-faint">Add one above — it will be used for CV Polish if no built-in key is set.</p></div> : (
        <div className="grid gap-3">
          {apis.map(api => (
            <div key={api.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#080C18] text-white"><Server className="size-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="text-sm font-semibold text-foreground">{api.name}</span><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", api.enabled !== false ? "bg-emerald-500/15 text-emerald-600" : "bg-zinc-500/15 text-zinc-500")}>{api.enabled !== false ? "Enabled" : "Disabled"}</span></div>
                <div className="truncate font-mono text-xs text-muted">{api.baseUrl} {api.model && `· ${api.model}`}</div>
                {api.apiKey && <div className="flex items-center gap-2 font-mono text-xs text-faint">Key: {showKey[api.id] ? api.apiKey : api.apiKey.slice(0, 4) + "••••" + api.apiKey.slice(-4)} <button onClick={() => setShowKey(s => ({ ...s, [api.id]: !s[api.id] }))} className="text-brand hover:underline">{showKey[api.id] ? <EyeOff className="size-3" /> : <Eye className="size-3" />}</button></div>}
              </div>
              <button onClick={() => test(api)} disabled={busy === api.id} className="rounded-lg border border-[#00C7E8]/30 bg-[#00C7E8]/10 px-3 py-2 text-xs font-medium text-[#0089A6] hover:bg-[#00C7E8]/15">{busy === api.id ? <Loader2 className="size-3 animate-spin" /> : <><TestTube className="mr-1 inline size-3" /> Test</>}</button>
              <button onClick={() => remove(api.id)} disabled={busy === api.id} className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100"><Trash2 className="size-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
