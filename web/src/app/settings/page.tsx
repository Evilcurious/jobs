"use client";

import { useState, useCallback, useMemo, lazy, Suspense } from "react";
import { Settings, Palette, Key, PlugZap, FileText, Server } from "lucide-react";
import { cn } from "@/lib/cn";
import { THEMES } from "@/lib/themes";

// Lazy heavy tabs — no lag on switch
const ApiKeysManager = lazy(() => import("@/components/api-keys-manager").then(m => ({ default: m.ApiKeysManager })));
const IntegrationsManager = lazy(() => import("@/components/integrations-manager").then(m => ({ default: m.IntegrationsManager })));
const CustomApisManager = lazy(() => import("@/components/custom-apis-manager").then(m => ({ default: m.CustomApisManager })));
const TemplatesSection = lazy(() => import("@/components/templates/templates-section").then(m => ({ default: m.TemplatesSection })));
const CadenceSettings = lazy(() => import("@/components/followups/cadence-settings").then(m => ({ default: m.CadenceSettings })));
import { LookPopup } from "@/components/look-popup";
import { GoogleOAuthCard } from "@/components/google-oauth-card";

type Tab = "look" | "keys" | "integrations" | "custom" | "templates";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{className?: string}>; desc: string }[] = [
  { id: "look", label: "Look & Feel", icon: Palette, desc: "Themes · cursor" },
  { id: "keys", label: "AI Keys", icon: Key, desc: "OpenAI · Anthropic" },
  { id: "integrations", label: "Integrations", icon: PlugZap, desc: "Gmail · Notion · Google" },
  { id: "custom", label: "Custom APIs", icon: Server, desc: "Cline endpoints" },
  { id: "templates", label: "Templates", icon: FileText, desc: "CV & cover" },
];

function Fallback() {
  return <div className="py-12 text-center text-sm text-muted animate-pulse">Loading…</div>;
}

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("look");
  const handleTab = useCallback((id: Tab) => setTab(id), []);

  const nav = useMemo(() => TABS, []);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#00C7E8] text-[#04131A] shadow"><Settings className="size-5" /></div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-sm text-muted">Themes, API keys, custom APIs, integrations — all in one place</p>
        </div>
        <span className="ml-auto hidden rounded-full border border-[#00C7E8]/20 bg-[#00C7E8]/10 px-2.5 py-1 text-xs font-medium text-[#0089A6] dark:text-[#33D6EF] sm:inline-flex">Devzard Settings</span>
      </div>

      <div className="mt-6 flex gap-6">
        {/* Desktop sidebar — memoized, no re-render on tab change */}
        <nav className="hidden w-56 shrink-0 flex-col gap-1 sm:flex" aria-label="Settings sections">
          {nav.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => handleTab(t.id)} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition will-change-transform", active ? "bg-[#00C7E8] text-[#04131A] shadow-[0_2px_12px_rgba(0,199,232,0.2)]" : "text-muted hover:bg-surface-hover hover:text-foreground")}>
                <Icon className="size-4 shrink-0" />
                <div className="min-w-0"><div className="text-sm font-medium leading-none">{t.label}</div><div className={cn("text-xs leading-none", active ? "text-[#04131A]/70" : "text-faint")}>{t.desc}</div></div>
              </button>
            );
          })}
          <div className="mt-4 rounded-xl border border-border bg-surface/40 p-3 text-xs leading-relaxed text-muted">
            <span className="font-medium text-foreground">Tip:</span> Custom APIs work like Cline — <code>/v1</code> + model + key → Test → used for CV polish.
          </div>
        </nav>

        {/* Mobile */}
        <div className="flex gap-1 overflow-x-auto pb-2 sm:hidden">
          {nav.map(t => (
            <button key={t.id} type="button" onClick={() => handleTab(t.id)} className={cn("whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition", tab === t.id ? "border-[#00C7E8] bg-[#00C7E8] text-[#04131A]" : "border-border bg-surface text-muted")}>{t.label}</button>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="devzard-card min-h-[420px] p-6 will-change-transform">
            {tab === "look" && <LookSettings />}
            {tab === "keys" && <Suspense fallback={<Fallback />}><ApiKeysManager /></Suspense>}
            {tab === "integrations" && (
              <Suspense fallback={<Fallback />}>
                <div className="space-y-6">
                  <GoogleOAuthCard />
                  <IntegrationsManager />
                </div>
              </Suspense>
            )}
            {tab === "custom" && <Suspense fallback={<Fallback />}><CustomApisManager /></Suspense>}
            {tab === "templates" && (
              <Suspense fallback={<Fallback />}>
                <div className="space-y-6">
                  <h3 className="text-sm font-semibold text-foreground">CV & Cover templates</h3>
                  <TemplatesSection kind="cv" />
                  <TemplatesSection kind="cover" />
                  <CadenceSettings />
                </div>
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LookSettings() {
  const [open, setOpen] = useState(false);
  const handleOpen = useCallback(() => setOpen(true), []);
  const handleClose = useCallback(() => setOpen(false), []);
  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Palette className="size-4 text-brand" /> Look & Feel — Themes, Language, Cursor</h3>
      <p className="text-xs leading-relaxed text-muted">Pick from {THEMES.length} themes. Changes apply instantly via rAF — no lag.</p>
      <button type="button" onClick={handleOpen} className="inline-flex items-center gap-2 rounded-xl bg-[#00C7E8] px-5 py-3 text-sm font-semibold text-[#04131A] shadow hover:bg-[#0AE6FF]">
        <Palette className="size-4" /> Open Look & Feel → {THEMES.length} Themes
      </button>
      <LookPopup open={open} onClose={handleClose} />
      <div className="grid gap-2 sm:grid-cols-3">
        {THEMES.slice(0, 3).map(t => (
          <div key={t.id} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex gap-1">{t.preview.map((c, i) => (<span key={i} className="size-5 rounded-full border border-black/5" style={{ background: c }} />))}</div>
            <div className="mt-2 text-sm font-medium text-foreground">{t.name}</div>
            <div className="text-xs text-muted">{t.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
