"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { AssistantConsole } from "@/components/assistant-console";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { LookButton } from "@/components/look-popup";
import { BackToTop } from "@/components/back-to-top";
import { CommandPalette } from "@/components/command-palette";
import { JobsProvider } from "@/components/jobs/job-store";
import { PipelineProvider } from "@/components/pipeline/pipeline-provider";
import { ApplyProvider } from "@/components/apply/apply-provider";
import { ExploreProvider } from "@/components/explore/explore-provider";
import { FirstScoreView } from "@/components/explore/first-score-view";
import { BetaBanner } from "@/components/beta/beta-banner";
import { WorkerPills } from "@/components/jobs/worker-pills";
import { UsageMeter } from "@/components/usage-meter";
import { visibleNavItems, isActivePath } from "@/lib/nav-items";

function DevzardSidebarMark({ size = 36 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.25)] ring-1 ring-white/10"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 96 96" width={size} height={size} className="h-full w-full" role="img">
        <rect width="96" height="96" rx="18" fill="#080C18" />
        {/* D — geometric */}
        <path
          d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z
             M 27.5 32.5 L 27.5 90 L 27.5 32.5"
          fill="white"
        />
        {/* Z */}
        <path
          d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z"
          fill="white"
        />
        {/* Cyan slash */}
        <path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8" />
      </svg>
    </span>
  );
}

export function AppShell({ children, followupsEnabled }: { children: React.ReactNode; followupsEnabled: boolean }) {
  const pathname = usePathname();
  const isAuthRoute = pathname === "/login" || pathname === "/signup" || pathname?.startsWith("/login/") || pathname?.startsWith("/signup/");
  if (isAuthRoute) {
    return <>{children}</>;
  }
  return (
    <JobsProvider>
      <PipelineProvider>
        <ApplyProvider>
          <ExploreProvider>
            <a
              href="#main-content"
              className="sr-only rounded-md bg-brand text-sm font-medium text-brand-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:px-3 focus:py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Skip to content
            </a>
            <MobileNav followupsEnabled={followupsEnabled} />
            {/* Cyan hairline accent — matches logo slash */}
            <div className="hidden h-[2px] w-full bg-gradient-to-r from-[#00C7E8] via-[#00C7E8] to-transparent md:block" aria-hidden />
            <div className="flex min-h-screen">
              {/* DEVZARD sidebar — dark navy slab, always, like Linear/Vercel */}
              <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col overflow-y-auto border-r border-white/10 bg-[#080C18] p-4 print:hidden md:flex">
                <Link href="/" className="mb-7 flex items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-3 ring-1 ring-white/10 backdrop-blur">
                  <DevzardSidebarMark size={38} />
                  <div className="flex flex-col leading-none">
                    <span className="text-[19px] font-black tracking-[0.18em] text-white">DEVZARD</span>
                    <span className="font-mono text-[9px] font-semibold tracking-[0.18em] text-[#00C7E8]">TALENT × OPPORTUNITY</span>
                  </div>
                </Link>

                <div className="mb-4">
                  <CommandPalette followupsEnabled={followupsEnabled} />
                </div>

                <nav className="flex flex-col gap-1">
                  {visibleNavItems(followupsEnabled).map(({ href, label, icon: Icon, chip }) => {
                    const active = isActivePath(href, pathname);
                    return (
                      <Link
                        key={href}
                        href={href}
                        className={cn(
                          "group flex items-center gap-3 rounded-lg px-3 py-[9px] text-[13.5px] font-medium transition-all",
                          active
                            ? "bg-[#00C7E8] text-[#080C18] shadow-[0_4px_20px_rgba(0,199,232,0.25)]"
                            : "text-white/60 hover:bg-white/[0.07] hover:text-white",
                        )}
                      >
                        <Icon className={cn("size-[18px] shrink-0", active ? "text-[#080C18]" : "text-white/50 group-hover:text-white")} />
                        <span className="tracking-[0.01em]">{label}</span>
                        {chip && (
                          <span
                            className={cn(
                              "ml-auto rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                              active ? "bg-black/15 text-[#080C18] ring-1 ring-black/10" : "border border-[#00C7E8]/30 bg-[#00C7E8]/15 text-[#7EE8FF]",
                            )}
                          >
                            {chip}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-3 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                  <WorkerPills />
                </div>

                <div className="mt-auto space-y-3 pb-3 pt-4">
                  <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                    <UsageMeter />
                  </div>
                  <LookButton />
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-3 py-2 ring-1 ring-white/10">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">Theme</span>
                    <ThemeToggle />
                  </div>
                  <p className="px-2 font-mono text-[10px] leading-relaxed text-white/30">
                    Local-first. Your data never leaves your machine. <span className="text-[#00C7E8]">●</span> Devzard v0.18
                  </p>
                </div>
              </aside>

              {/* Main — subtle cyan grid wash */}
              <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
                <main id="main-content" tabIndex={-1} className="devzard-main flex-1 focus:outline-none">
                  {children}
                </main>
              </div>

              <div className="print:hidden">
                <AssistantConsole />
                <BackToTop />
                <FirstScoreView />
                <BetaBanner />
              </div>
            </div>
          </ExploreProvider>
        </ApplyProvider>
      </PipelineProvider>
    </JobsProvider>
  );
}
