"use client";

import { useState, useEffect } from "react";
import { Settings, Palette, User, Key, PlugZap, Shield, FileText } from "lucide-react";
import { cn } from "@/lib/cn";
import { ApiKeysManager } from "@/components/api-keys-manager";
import { IntegrationsManager } from "@/components/integrations-manager";
import { AccountManager } from "@/components/account-manager";
import { AdminPanel } from "@/components/admin-panel";
import { LookPopup } from "@/components/look-popup";
import { THEMES, LANGUAGES, CURSORS } from "@/lib/themes";
import { CadenceSettings } from "@/components/followups/cadence-settings";
import { TemplatesSection } from "@/components/templates/templates-section";

type Tab = "look" | "account" | "keys" | "integrations" | "templates" | "admin";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{className?: string}>; desc: string }[] = [
  { id: "look", label: "Look & Feel", icon: Palette, desc: "Themes, language, cursor" },
  { id: "account", label: "Account", icon: User, desc: "Email & password" },
  { id: "keys", label: "AI Keys", icon: Key, desc: "Your AI providers" },
  { id: "integrations", label: "Integrations", icon: PlugZap, desc: "Gmail, Notion…" },
  { id: "templates", label: "Templates", icon: FileText, desc: "CV & cover" },
  { id: "admin", label: "Admin", icon: Shield, desc: "Users & keys" },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("look");
  const [role, setRole] = useState<string>("");

  useEffect(() => {
    fetch("/api/auth/me").then(r=>r.json()).then(j=>setRole(j.user?.role || "")).catch(()=>{});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#00C7E8] text-[#04131A] shadow"><Settings className="size-5" /></div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-sm text-muted">Config + Look unified — themes, language, cursor, account, keys, integrations</p>
        </div>
        <span className="ml-auto hidden rounded-full border border-[#00C7E8]/20 bg-[#00C7E8]/10 px-2.5 py-1 text-xs font-medium text-[#0089A6] dark:text-[#33D6EF] sm:inline-flex">Devzard Settings</span>
      </div>

      <div className="mt-6 flex gap-6">
        {/* sidebar tabs */}
        <nav className="hidden w-56 shrink-0 flex-col gap-1 sm:flex">
          {TABS.filter(t => t.id !== "admin" || role === "admin").map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                  active ? "bg-[#00C7E8] text-[#04131A] shadow-[0_2px_12px_rgba(0,199,232,0.2)]" : "text-muted hover:bg-surface-hover hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <div className="min-w-0"><div className="text-sm font-medium leading-none">{t.label}</div><div className={cn("text-xs leading-none", active ? "text-[#04131A]/70" : "text-faint")}>{t.desc}</div></div>
              </button>
            );
          })}
          <div className="mt-4 rounded-xl border border-border bg-surface/40 p-3 text-xs leading-relaxed text-muted">
            <span className="font-medium text-foreground">Tip:</span> Use <span className="font-mono">Look & Feel</span> to try {THEMES.length} themes, {LANGUAGES.length} languages & {CURSORS.length} cursors instantly.
          </div>
        </nav>

        {/* mobile tabs */}
        <div className="sm:hidden flex gap-1 overflow-x-auto pb-2">
          {TABS.filter(t => t.id !== "admin" || role === "admin").map(t => (
            <button key={t.id} type="button" onClick={()=>setTab(t.id)} className={cn("whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium", tab===t.id ? "border-[#00C7E8] bg-[#00C7E8] text-[#04131A]" : "border-border bg-surface text-muted")}>{t.label}</button>
          ))}
        </div>

        {/* content */}
        <div className="min-w-0 flex-1">
          <div className="devzard-card p-6">
            {tab === "look" && <LookSettings />}
            {tab === "account" && <AccountManager />}
            {tab === "keys" && <PerUserKeysManager />}
            {tab === "integrations" && <IntegrationsManager />}
            {tab === "templates" && (
              <div className="space-y-6">
                <h3 className="text-sm font-semibold text-foreground">CV & Cover templates</h3>
                <TemplatesSection kind="cv" />
                <TemplatesSection kind="cover" />
                <CadenceSettings />
              </div>
            )}
            {tab === "admin" && <AdminPanel />}
          </div>
        </div>
      </div>
    </div>
  );
}

function LookSettings() {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Palette className="size-4 text-brand"/> Look & Feel — Themes, Language, Cursor</h3>
      <p className="text-xs leading-relaxed text-muted">Pick from {THEMES.length} themes, {LANGUAGES.length} languages and {CURSORS.length} cursors. Changes save to your browser instantly (localStorage). Open the full picker:</p>
      <button type="button" onClick={()=>setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#00C7E8] px-5 py-3 text-sm font-semibold text-[#04131A] shadow hover:bg-[#0AE6FF]"> <Palette className="size-4"/> Open Look & Feel → {THEMES.length} Themes</button>
      <LookPopup open={open} onClose={()=>setOpen(false)} />
      <div className="grid gap-2 sm:grid-cols-3">
        {THEMES.slice(0,3).map(t=>(
          <div key={t.id} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex gap-1">{t.preview.map((c,i)=><span key={i} className="size-5 rounded-full border border-black/5" style={{background:c}}/>)}</div>
            <div className="mt-2 text-sm font-medium text-foreground">{t.name}</div>
            <div className="text-xs text-muted">{t.description}</div>
          </div>
        ))}
      </div>
      <p className="rounded-lg bg-surface-hover px-3 py-2 text-xs text-muted">Also accessible from the sidebar <span className="font-medium text-foreground">Look & Feel</span> button — always one click away.</p>
    </div>
  );
}

function PerUserKeysManager() {
  // re-use ApiKeysManager but per-user: if logged in, save to /api/user/api-keys, else global
  const [user, setUser] = useState<{ email:string }|null>(null);
  useEffect(()=>{ fetch("/api/auth/me").then(r=>r.json()).then(j=>setUser(j.user||null)).catch(()=>{}); }, []);
  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Key className="size-4 text-brand"/> My AI Providers — per user</h3>
      <p className="text-xs text-muted">Each user adds their own keys here. They are stored per-account (not global .env) and carried with your login. {user ? <>Signed in as <span className="font-medium text-foreground">{user.email}</span> — keys below are yours.</> : <>Sign in to save per-user keys.</>}</p>
      {/* We reuse the existing ApiKeysManager but patch its endpoints to per-user when authenticated */}
      <ApiKeysManager perUser={!!user} />
    </div>
  );
}
