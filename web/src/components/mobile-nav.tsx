"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/theme-toggle";
import { WorkerPills } from "@/components/jobs/worker-pills";
import { UsageMeter } from "@/components/usage-meter";
import { visibleNavItems, isActivePath } from "@/lib/nav-items";
import { useJobs } from "@/components/jobs/job-store";

const STYLE = `
.co-mnav{position:sticky;top:0;z-index:30;background:#080C18;border-bottom:1px solid rgba(255,255,255,.10);padding-top:calc(env(safe-area-inset-top) + .6rem)}
.co-mnav-inner{height:2px;background:linear-gradient(90deg,#00C7E8 0%, #00C7E8 35%, transparent 85%)}
.co-mscrim{position:fixed;inset:0;z-index:60;background:rgba(8,12,24,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .3s ease}
.co-mscrim.open{opacity:1;pointer-events:auto}
.co-mdrawer{position:fixed;top:0;right:0;bottom:0;z-index:61;width:min(20rem,86vw);overflow-y:auto;overscroll-behavior:contain;transform:translateX(calc(100% + 6rem));transition:transform .34s cubic-bezier(.32,.72,0,1);will-change:transform;background:#080C18;border-left:1px solid rgba(255,255,255,.10);box-shadow:-16px 0 48px -16px rgba(0,0,0,.6);padding-top:calc(env(safe-area-inset-top) + .25rem)}
.co-mdrawer.open{transform:translateX(0)}
.co-msafe{padding-bottom:calc(1rem + env(safe-area-inset-bottom))}
.co-pulse{animation:co-pulse 1.6s ease-in-out infinite}
@keyframes co-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@media(prefers-reduced-motion:reduce){.co-mdrawer,.co-mscrim{transition:none}.co-pulse{animation:none}}
@media print{.co-mnav,.co-mscrim,.co-mdrawer{display:none}}
`;

function MiniMark({ size = 30 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-white shadow-sm ring-1 ring-white/10"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 96 96" width={size} height={size} className="h-full w-full">
        <rect width="96" height="96" rx="18" fill="#080C18" />
        <path d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z" fill="white" />
        <path d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z" fill="white" />
        <path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8" />
      </svg>
    </span>
  );
}

export function MobileNav({ followupsEnabled }: { followupsEnabled: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const { jobs } = useJobs();
  const running = jobs.filter((j) => j.status === "running").length;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key === "Tab" && panelRef.current) {
        const els = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a, button")?.focus(), 60);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); clearTimeout(t); };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 48rem)");
    const handler = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const drag = useRef({ x0: 0, dx: 0, active: false });
  return (
    <>
      <style>{STYLE}</style>
      <header className="co-mnav md:hidden">
        <div className="co-mnav-inner" aria-hidden />
        <div className="flex items-center gap-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Devzard home">
            <MiniMark size={32} />
            <div className="flex flex-col leading-none">
              <span className="text-[16px] font-black tracking-[0.16em] text-white">DEVZARD</span>
              <span className="font-mono text-[8px] font-semibold tracking-[0.16em] text-[#00C7E8]">TALENT × OPPORTUNITY</span>
            </div>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-white/10 p-2 text-white ring-1 ring-white/10 transition-colors hover:bg-white/15"
            >
              <Menu className="size-5" />
              {running > 0 && <span aria-hidden className="co-pulse absolute right-1.5 top-1.5 size-2 rounded-full bg-[#00C7E8] ring-2 ring-[#080C18]" />}
            </button>
          </div>
        </div>
      </header>

      <div className={cn("co-mscrim md:hidden", open && "open")} onClick={() => setOpen(false)} aria-hidden />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        inert={!open}
        className={cn("co-mdrawer flex flex-col md:hidden", open && "open")}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <MiniMark size={28} />
            <span className="text-[15px] font-black tracking-[0.14em] text-white">DEVZARD</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-white/10 p-1.5 text-white/70 ring-1 ring-white/10 hover:bg-white/15 hover:text-white"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 px-3">
          {visibleNavItems(followupsEnabled).map(({ href, label, icon: Icon, chip }) => {
            const active = isActivePath(href, pathname);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-3 text-[14px] font-medium transition-colors",
                  active ? "bg-[#00C7E8] text-[#080C18] shadow-[0_4px_20px_rgba(0,199,232,0.25)]" : "text-white/60 hover:bg-white/[0.07] hover:text-white",
                )}
              >
                <Icon className="size-5 shrink-0" />
                {label}
                {chip && (
                  <span className={cn(
                    "ml-auto rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                    active ? "bg-black/15 text-[#080C18]" : "border border-[#00C7E8]/30 bg-[#00C7E8]/15 text-[#7EE8FF]"
                  )}>{chip}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mx-3 mt-3 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
          <WorkerPills />
        </div>

        <div className="co-msafe mt-auto space-y-3 border-t border-white/10 px-4 pt-4">
          <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
            <UsageMeter />
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 ring-1 ring-white/10">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">Theme</span>
            <ThemeToggle showLabel className="bg-white/10" />
          </div>
        </div>
      </aside>
    </>
  );
}
