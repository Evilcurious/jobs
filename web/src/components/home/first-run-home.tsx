"use client";

import { HeroGlow } from "@/components/hero-glow";
import { CvIngest } from "@/components/cv/cv-ingest";
import { LinkedInPaste } from "@/components/linkedin-paste";
import { OnboardingProgress } from "@/components/home/onboarding-progress";
import { DevzardHeroLockup } from "@/components/devzard-logo";

export function FirstRunHome() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8 md:py-12">
      {/* Logo hero — the brand moment */}
      <div className="mb-6 flex justify-center">
        <DevzardHeroLockup />
      </div>

      <section className="devzard-card relative overflow-hidden px-7 py-10 md:px-10 md:py-11">
        <HeroGlow />
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-surface/55 backdrop-blur-[1px] dark:bg-[#0F1A2A]/60" />
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#00C7E8]/20 bg-[#00C7E8]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0089A6] dark:text-[#33D6EF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00C7E8] shadow-[0_0_8px_#00C7E8]" /> Local-first · your machine · Devzard
          </p>
          <h1 className="mt-4 text-[30px] font-black leading-[1.02] tracking-[-0.02em] text-foreground md:text-[40px]">
            Drop your CV. See who&apos;s hiring you in <span className="bg-gradient-to-r from-[#00C7E8] to-[#0AE6FF] bg-clip-text text-transparent">60 seconds</span>.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            No account. Paste text or drop a .md / .txt file to start. A PDF needs an AI CLI in{" "}
            <a href="/config" className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">
              Config
            </a>{" "}
            first. The market scan is <span className="font-semibold text-foreground">free</span>. You only spend tokens when you choose to score a role.
          </p>
          <div className="mt-7">
            <CvIngest />
          </div>
        </div>
      </section>

      <div className="mt-6 rounded-2xl border border-border bg-surface/60 p-1 shadow-sm backdrop-blur">
        <LinkedInPaste />
      </div>

      <div className="devzard-card mt-6 p-5">
        <OnboardingProgress compact />
      </div>
    </div>
  );
}
