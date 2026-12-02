"use client";

import { useEffect, useState } from "react";
import { Mail, Database, HardDrive, Rocket, Check, PlugZap, Trash2, Loader2, ExternalLink, Shield, Settings2, Link2, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  gmail: Mail,
  notion: Database,
  drive: HardDrive,
  vercel: Rocket,
};

const OAUTH_URLS: Record<string, string> = {
  gmail: "https://console.cloud.google.com/apis/credentials",
  notion: "https://www.notion.so/my-integrations",
  drive: "https://console.cloud.google.com/apis/credentials",
  vercel: "https://vercel.com/account/tokens",
};

type Provider = {
  id: string;
  label: string;
  description: string;
  scopes: string[];
  env: string;
  connected: boolean;
  viaEnv: boolean;
  config: Record<string, unknown> | null;
};

export function IntegrationsManager() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [showToken, setShowToken] = useState<Record<string, boolean>>({});
  const [forms, setForms] = useState<Record<string, Record<string, string>>>({});

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/integrations");
      const j = await r.json();
      setProviders(j.providers ?? []);
    } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function connect(id: string) {
    setBusy(id);
    const cfg = forms[id] ?? {};
    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: id, action: "connect", config: cfg }),
      });
      await load();
    } finally { setBusy(null); }
  }

  async function disconnect(id: string) {
    setBusy(id);
    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: id, action: "disconnect" }),
      });
      await load();
    } finally { setBusy(null); }
  }

  async function saveConfig(id: string) {
    setBusy(id);
    const cfg = forms[id] ?? {};
    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: id, action: "update", config: cfg }),
      });
      await load();
    } finally { setBusy(null); }
  }

  if (loading) return <div className="flex items-center gap-2 py-4 text-sm text-muted"><Loader2 className="size-4 animate-spin" /> Loading integrations…</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <PlugZap className="size-4 text-brand" /> Integrations — Gmail & Notion
          </h3>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
            Attach your accounts once — config shows right here in <span className="font-medium text-foreground">Config</span>. Gmail for inbox/tracker sync, Notion for pipeline DB. Drive & Vercel are bonus.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#00C7E8]/20 bg-[#00C7E8]/10 px-2.5 py-1 text-[11px] font-medium text-[#0089A6] dark:text-[#33D6EF]">
          <Link2 className="size-3" /> 4 providers
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {providers.map((p) => {
          const Icon = ICONS[p.id] ?? Settings2;
          const connected = p.connected;
          const isBusy = busy === p.id;
          const form = forms[p.id] ?? {};
          const isMain = p.id === "gmail" || p.id === "notion";
          return (
            <div
              key={p.id}
              className={cn(
                "relative overflow-hidden rounded-2xl border p-4 transition",
                connected ? "border-[#00C7E8]/30 bg-[#00C7E8]/[0.06] shadow-[0_4px_16px_rgba(0,199,232,0.08)]" : "border-border bg-surface/60",
                isMain && "ring-1 ring-[#00C7E8]/10",
              )}
            >
              {isMain && <span className="absolute right-3 top-3 rounded-full bg-[#00C7E8] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#04131A]">Featured</span>}
              <div className="flex items-start gap-3">
                <div className={cn("flex size-10 items-center justify-center rounded-xl border", connected ? "border-[#00C7E8]/30 bg-[#00C7E8]/15 text-[#00C7E8]" : "border-border bg-surface text-muted")}>
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{p.label}</span>
                    {connected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <Check className="size-3" /> {p.viaEnv ? "via .env" : "Connected"}
                      </span>
                    ) : (
                      <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[11px] text-muted">Not connected</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{p.description}</p>
                  <p className="mt-1 font-mono text-[10px] text-faint">{p.env} · {p.scopes.join(", ")}</p>
                </div>
              </div>

              {/* Config display when connected */}
              {connected && p.config && (
                <div className="mt-3 rounded-xl border border-border bg-surface p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Config</span>
                    <span className="font-mono text-[10px] text-faint">{p.config.connectedAt ? new Date(p.config.connectedAt as string).toLocaleDateString() : ""}</span>
                  </div>
                  <dl className="mt-2 space-y-1 text-xs">
                    {(["email", "account", "workspace", "database", "token", "databaseId"] as const).map((k) =>
                      p.config?.[k] ? (
                        <div key={k} className="flex justify-between gap-2">
                          <dt className="capitalize text-muted">{k}</dt>
                          <dd className="truncate font-mono text-foreground">{String(p.config[k]).slice(0, 48)}</dd>
                        </div>
                      ) : null,
                    )}
                    {p.config.syncEnabled !== undefined && (
                      <div className="flex justify-between"><dt className="text-muted">Sync</dt><dd className="text-foreground">{p.config.syncEnabled ? "ON" : "OFF"}</dd></div>
                    )}
                  </dl>
                  {/* quick config edit */}
                  <div className="mt-3 flex gap-2">
                    <input
                      value={form.email ?? (p.config?.email as string) ?? ""}
                      onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), email: e.target.value } }))}
                      placeholder={p.id === "gmail" ? "gmail address" : p.id === "notion" ? "workspace name" : "account / token label"}
                      className="flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs outline-none focus:border-brand/40"
                    />
                    <button type="button" onClick={() => void saveConfig(p.id)} disabled={isBusy} className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-hover disabled:opacity-40">
                      {isBusy ? <Loader2 className="size-3 animate-spin" /> : "Save"}
                    </button>
                  </div>
                </div>
              )}

              {/* Connect form when not connected */}
              {!connected && (
                <div className="mt-3 space-y-2">
                  {p.id === "gmail" && (
                    <>
                      <input
                        value={form.email ?? ""}
                        onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), email: e.target.value } }))}
                        placeholder="you@gmail.com"
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-brand/40"
                      />
                      <label className="flex items-center gap-2 text-xs text-muted">
                        <input type="checkbox" checked={form.syncEnabled !== "false"} onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), syncEnabled: e.target.checked ? "true" : "false" } }))} className="accent-[#00C7E8]" />
                        Auto-sync job alerts → tracker
                      </label>
                    </>
                  )}
                  {p.id === "notion" && (
                    <>
                      <input
                        value={form.workspace ?? ""}
                        onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), workspace: e.target.value } }))}
                        placeholder="Workspace name"
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-brand/40"
                      />
                      <input
                        value={form.databaseId ?? ""}
                        onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), databaseId: e.target.value } }))}
                        placeholder="Database ID (or leave empty to create)"
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs outline-none placeholder:text-faint focus:border-brand/40"
                      />
                      <div className="relative">
                        <input
                          type={showToken[p.id] ? "text" : "password"}
                          value={form.token ?? ""}
                          onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), token: e.target.value } }))}
                          placeholder="Notion token (ntn_…)"
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 pr-8 font-mono text-xs outline-none placeholder:text-faint focus:border-brand/40"
                        />
                        <button type="button" onClick={() => setShowToken((s) => ({ ...s, [p.id]: !s[p.id] }))} className="absolute right-2 top-1/2 -translate-y-1/2 text-faint hover:text-foreground">
                          {showToken[p.id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                    </>
                  )}
                  {(p.id === "drive" || p.id === "vercel") && (
                    <input
                      value={form.token ?? ""}
                      onChange={(e) => setForms((s) => ({ ...s, [p.id]: { ...(s[p.id] ?? {}), token: e.target.value } }))}
                      placeholder={p.id === "vercel" ? "Vercel token" : "Drive token / leave empty for OAuth"}
                      type={showToken[p.id] ? "text" : "password"}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs outline-none placeholder:text-faint focus:border-brand/40"
                    />
                  )}
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                {!connected ? (
                  <button
                    type="button"
                    onClick={() => void connect(p.id)}
                    disabled={isBusy}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00C7E8] px-4 py-2 text-sm font-semibold text-[#04131A] shadow-[0_2px_10px_rgba(0,199,232,0.2)] hover:bg-[#0AE6FF] disabled:opacity-40"
                  >
                    {isBusy ? <Loader2 className="size-4 animate-spin" /> : <PlugZap className="size-4" />}
                    Attach {p.label}
                  </button>
                ) : (
                  <>
                    <span className="flex-1 text-xs text-muted">{p.viaEnv ? "Managed via env file" : "Active · config below"}</span>
                    <button type="button" onClick={() => void disconnect(p.id)} disabled={isBusy} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-faint hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30">
                      <Trash2 className="size-3.5" /> Detach
                    </button>
                  </>
                )}
                <a href={OAUTH_URLS[p.id]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-muted hover:bg-surface-hover hover:text-foreground">
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[#00C7E8]/20 bg-[#00C7E8]/10 px-3 py-2.5 text-xs leading-relaxed text-muted">
        <Shield className="mt-0.5 size-4 shrink-0 text-[#00C7E8]" />
        <span><span className="font-medium text-foreground">Gmail & Notion attached here show in Config.</span> Their config (email/workspace/database, scopes, sync toggle, connected date) renders above when active. Disconnect anytime — token cleared locally. For real OAuth, wire the provider dashboard link (top-right) to your OAuth flow; this UI is the config surface.</span>
      </div>
    </div>
  );
}
