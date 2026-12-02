"use client";

import { useEffect, useState } from "react";
import { Palette, Languages, MousePointer2, X, Check, Sparkles } from "lucide-react";
import { THEMES, LANGUAGES, CURSORS, type ThemeId, type LangCode, type CursorId, THEME_CSS } from "@/lib/themes";
import { cn } from "@/lib/cn";

const THEME_KEY = "devzard:theme-id";
const LANG_KEY = "devzard:lang";
const CURSOR_KEY = "devzard:cursor";

function applyTheme(id: ThemeId) {
  const def = THEMES.find(t => t.id === id);
  if (!def) return;
  const vars = THEME_CSS[id];
  const root = document.documentElement;
  root.setAttribute("data-theme", id);
  root.classList.toggle("dark", def.kind === "dark");
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  // also set brand vars for tailwind @theme inline
  root.style.setProperty("--color-brand", vars["--brand"] || "#00C7E8");
  localStorage.setItem(THEME_KEY, id);
  // update theme-color meta
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", vars["--bg"] || (def.kind === "dark" ? "#070B14" : "#F2F5F8"));
  window.dispatchEvent(new Event("themechange"));
}

function applyCursor(id: CursorId) {
  const c = CURSORS.find(x => x.id === id);
  if (!c) return;
  document.documentElement.style.cursor = c.css as string;
  // custom cursor overlays via class
  document.documentElement.setAttribute("data-cursor", id);
  localStorage.setItem(CURSOR_KEY, id);
}

function applyLang(code: LangCode) {
  localStorage.setItem(LANG_KEY, code);
  document.documentElement.lang = code;
  window.dispatchEvent(new CustomEvent("devzard:lang", { detail: code }));
}

export function LookPopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [theme, setTheme] = useState<ThemeId>("devzard-dark");
  const [lang, setLang] = useState<LangCode>("en");
  const [cursor, setCursor] = useState<CursorId>("default");
  const [tab, setTab] = useState<"themes" | "language" | "cursor">("themes");

  useEffect(() => {
    if (!open) return;
    setTheme((localStorage.getItem(THEME_KEY) as ThemeId) || (document.documentElement.getAttribute("data-theme") as ThemeId) || "devzard-dark");
    setLang((localStorage.getItem(LANG_KEY) as LangCode) || "en");
    setCursor((localStorage.getItem(CURSOR_KEY) as CursorId) || "default");
  }, [open]);

  useEffect(() => {
    // hydrate on mount
    const tid = (localStorage.getItem(THEME_KEY) as ThemeId) || null;
    if (tid) applyTheme(tid);
    const cur = (localStorage.getItem(CURSOR_KEY) as CursorId) || null;
    if (cur) applyCursor(cur);
    const lc = (localStorage.getItem(LANG_KEY) as LangCode) || null;
    if (lc) document.documentElement.lang = lc;
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center md:items-center" role="dialog" aria-modal="true" aria-label="Look & Feel">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative max-h-[86vh] w-full max-w-[760px] overflow-hidden rounded-t-[20px] border border-white/10 bg-[#0F1A2A] shadow-[0_16px_64px_rgba(0,0,0,0.6)] md:rounded-[20px]">
        {/* header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#00C7E8] text-[#04131A]">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">Look & Feel</h2>
              <p className="text-xs text-white/60">Themes · Language · Cursor</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg bg-white/10 p-2 text-white/70 hover:bg-white/15 hover:text-white">
            <X className="size-5" />
          </button>
        </div>

        {/* tabs */}
        <div className="flex gap-1 border-b border-white/10 bg-white/[0.04] px-2 py-2">
          {[
            { id: "themes", label: "Themes", icon: Palette, count: THEMES.length },
            { id: "language", label: "Language", icon: Languages, count: LANGUAGES.length },
            { id: "cursor", label: "Cursor", icon: MousePointer2, count: CURSORS.length },
          ].map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition",
                  active ? "bg-[#00C7E8] text-[#04131A] shadow" : "text-white/60 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="size-4" /> {t.label} <span className="rounded-full bg-black/15 px-1.5 py-0.5 text-[10px]">{t.count}</span>
              </button>
            );
          })}
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-4">
          {tab === "themes" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {THEMES.map(th => {
                const active = theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => { setTheme(th.id); applyTheme(th.id); }}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-3 text-left transition",
                      active ? "border-[#00C7E8] bg-[#00C7E8]/10 ring-1 ring-[#00C7E8]/30" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.07]",
                    )}
                  >
                    <div className="flex gap-1">
                      {th.preview.map((c, i) => (
                        <span key={i} className="size-6 rounded-full border border-white/10" style={{ background: c }} />
                      ))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-white">{th.name}</span>
                        <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-medium", th.kind === "dark" ? "bg-white/15 text-white/80" : "bg-black/15 text-black/70")}>
                          {th.kind}
                        </span>
                      </div>
                      <span className="text-xs text-white/50">{th.description}</span>
                    </div>
                    {active && <Check className="size-5 shrink-0 text-[#00C7E8]" />}
                  </button>
                );
              })}
            </div>
          )}

          {tab === "language" && (
            <div className="grid gap-2 sm:grid-cols-2">
              {LANGUAGES.map(l => {
                const active = lang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => { setLang(l.code as LangCode); applyLang(l.code as LangCode); }}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition",
                      active ? "border-[#00C7E8] bg-[#00C7E8]/10 ring-1 ring-[#00C7E8]/30" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.07]",
                    )}
                  >
                    <span className="text-xl">{l.flag}</span>
                    <span className="flex-1 text-sm font-medium text-white">{l.name}</span>
                    <span className="font-mono text-xs text-white/40">{l.code}</span>
                    {active && <Check className="size-4 text-[#00C7E8]" />}
                  </button>
                );
              })}
            </div>
          )}

          {tab === "cursor" && (
            <div className="grid gap-2 sm:grid-cols-3">
              {CURSORS.map(c => {
                const active = cursor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { setCursor(c.id as CursorId); applyCursor(c.id as CursorId); }}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl border px-3 py-4 text-center transition",
                      active ? "border-[#00C7E8] bg-[#00C7E8]/10 ring-1 ring-[#00C7E8]/30" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.07]",
                    )}
                    style={{ cursor: c.css as string }}
                  >
                    <span className="text-xl">{c.icon}</span>
                    <span className="text-xs font-medium text-white">{c.name}</span>
                    <span className="font-mono text-[10px] text-white/40">{c.css}</span>
                    {active && <span className="mt-1 rounded-full bg-[#00C7E8] px-2 py-0.5 text-[10px] font-semibold text-[#04131A]">Active</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.04] px-5 py-3">
          <span className="text-xs text-white/50">{THEMES.length} themes · {LANGUAGES.length} languages · {CURSORS.length} cursors</span>
          <button type="button" onClick={onClose} className="rounded-xl bg-[#00C7E8] px-4 py-2 text-sm font-semibold text-[#04131A] hover:bg-[#0AE6FF]">Done</button>
        </div>
      </div>
    </div>
  );
}

export function LookButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full items-center gap-2 rounded-lg bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/10 hover:bg-white/10"
      >
        <Palette className="size-4 text-[#00C7E8]" /> Look & Feel
        <span className="ml-auto rounded-full bg-[#00C7E8]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#7EE8FF]">Themes</span>
      </button>
      <LookPopup open={open} onClose={() => setOpen(false)} />
    </>
  );
}
