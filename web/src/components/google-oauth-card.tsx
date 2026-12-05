"use client";

import { useEffect, useState, useCallback, memo } from "react";
import { Shield, Eye, EyeOff, Loader2, ExternalLink, Check, KeyRound, PlugZap, Settings2, Globe } from "lucide-react";

type GoogleConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes?: string;
  connected?: boolean;
};

export const GoogleOAuthCard = memo(function GoogleOAuthCard() {
  const [cfg, setCfg] = useState<GoogleConfig>({ clientId: "", clientSecret: "", redirectUri: "", scopes: "" });
  const [showSecret, setShowSecret] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<{ connected: boolean; config: any } | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/integrations");
      const j = await r.json();
      const g = j.providers?.find((p: any) => p.id === "google_oauth");
      if (g?.config) {
        setStatus({ connected: !!g.connected, config: g.config });
        setCfg({
          clientId: g.config.clientId || "",
          clientSecret: g.config.clientSecret || "",
          redirectUri: g.config.redirectUri || (typeof window !== "undefined" ? window.location.origin + "/api/auth/callback/google" : ""),
          scopes: g.config.scopes || "",
        });
      } else {
        setCfg(c => ({ ...c, redirectUri: window.location.origin + "/api/auth/callback/google" }));
      }
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = useCallback(async () => {
    setBusy(true);
    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google_oauth", action: "connect", config: { ...cfg, connected: !!(cfg.clientId && cfg.clientSecret) } }),
      });
      setSaved(true);
      await load();
      setTimeout(() => setSaved(false), 2000);
    } finally { setBusy(false); }
  }, [cfg, load]);

  const disconnect = useCallback(async () => {
    setBusy(true);
    try {
      await fetch("/api/integrations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: "google_oauth", action: "disconnect" }) });
      setCfg({ clientId: "", clientSecret: "", redirectUri: window.location.origin + "/api/auth/callback/google", scopes: "" });
      await load();
    } finally { setBusy(false); }
  }, [load]);

  return (
    <div className="rounded-2xl border border-[#00C7E8]/20 bg-gradient-to-br from-[#00C7E8]/[0.06] to-transparent p-5">
      <div className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
          <Globe className="size-5 text-[#4285F4]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-foreground">Google OAuth 2.0</h3>
            {status?.connected ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-600"><Check className="size-3" /> Connected</span>
            ) : (
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-white/10 dark:text-white/60">Not configured</span>
            )}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">Add your Google Cloud OAuth Client ID & Secret. Used for Gmail + Sign-in. Create one at <a href="https://console.cloud.google.com/apis/credentials" target="_blank" className="font-medium text-[#00A8C5] hover:underline">console.cloud.google.com</a> → Create Credentials → OAuth Client ID (Web).</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <label className="space-y-1">
          <span className="flex items-center gap-1.5 text-xs font-medium text-foreground"><KeyRound className="size-3.5 text-[#00C7E8]" /> Client ID *</span>
          <input value={cfg.clientId} onChange={e => setCfg({ ...cfg, clientId: e.target.value })} placeholder="xxxx.apps.googleusercontent.com" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 font-mono text-sm outline-none placeholder:text-faint focus:border-[#00C7E8]/50 focus:ring-2 focus:ring-[#00C7E8]/15" />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-foreground">Client Secret *</span>
          <div className="relative">
            <input type={showSecret ? "text" : "password"} value={cfg.clientSecret} onChange={e => setCfg({ ...cfg, clientSecret: e.target.value })} placeholder="GOCSPX-..." className="w-full rounded-xl border border-border bg-background px-3 py-2.5 pr-10 font-mono text-sm outline-none placeholder:text-faint focus:border-[#00C7E8]/50 focus:ring-2 focus:ring-[#00C7E8]/15" />
            <button type="button" onClick={() => setShowSecret(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-faint hover:text-foreground">{showSecret ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
          </div>
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-foreground">Redirect URI</span>
          <input value={cfg.redirectUri} onChange={e => setCfg({ ...cfg, redirectUri: e.target.value })} placeholder="https://yourdomain.com/api/auth/callback/google" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 font-mono text-xs text-muted outline-none focus:border-[#00C7E8]/50" />
          <p className="text-[11px] text-faint">Add this exact URI to Google Cloud → Authorized redirect URIs.</p>
        </label>
        <label className="space-y-1">
          <span className="flex items-center gap-1 text-xs font-medium text-foreground"><Settings2 className="size-3" /> Scopes (optional)</span>
          <input value={cfg.scopes} onChange={e => setCfg({ ...cfg, scopes: e.target.value })} placeholder="openid email profile https://www.googleapis.com/auth/gmail.readonly" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 font-mono text-xs text-muted outline-none focus:border-[#00C7E8]/50" />
        </label>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={save} disabled={busy || !cfg.clientId || !cfg.clientSecret} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00C7E8] px-4 py-2.5 text-sm font-semibold text-[#04131A] shadow hover:bg-[#0AE6FF] disabled:opacity-40">
          {busy ? <Loader2 className="size-4 animate-spin" /> : saved ? <Check className="size-4" /> : <PlugZap className="size-4" />} {saved ? "Saved!" : status?.connected ? "Update" : "Save & Connect"}
        </button>
        {status?.connected && (
          <button type="button" onClick={disconnect} disabled={busy} className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-muted hover:bg-surface-hover">Disconnect</button>
        )}
        <a href="https://console.cloud.google.com/apis/credentials" target="_blank" className="rounded-xl border border-border bg-surface p-2.5 text-muted hover:bg-surface-hover"><ExternalLink className="size-4" /></a>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2 text-xs leading-relaxed text-muted dark:bg-white/[0.04]">
        <Shield className="size-4 shrink-0 text-[#00C7E8]" /> Stored locally in <code className="font-mono text-[11px]">.devzard/integrations.json</code>. Never sent elsewhere until you authorize. For production, use env <code>GOOGLE_CLIENT_ID</code>/<code>GOOGLE_CLIENT_SECRET</code>.
      </div>
    </div>
  );
});
