"use client";

import { HeroGlow } from "@/components/hero-glow";
import { CvIngest } from "@/components/cv/cv-ingest";
import { LinkedInPaste } from "@/components/linkedin-paste";
import { OnboardingProgress } from "@/components/home/onboarding-progress";
import { DevzardHeroLockup } from "@/components/devzard-logo";

export function FirstRunHome() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 md:py-16">
      <section className="dot-bg relative overflow-hidden rounded-2xl border border-border bg-surface/50 px-7 py-10 md:px-10 md:py-12">
        <HeroGlow />
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-surface/60 backdrop-blur-[2px] dark:bg-background/50" />
        <div className="relative z-10">
          <div className="mb-6 flex justify-center md:justify-start">
            <DevzardHeroLockup />
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            <span className="text-brand">//</span> local-first · your machine · devzard
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground md:text-5xl">
            Drop your CV. See who&apos;s hiring you in <span className="text-brand">60 seconds</span>.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
            No account. Paste text or drop a .md / .txt file to start. A PDF needs an AI CLI in{" "}
            <a href="/config" className="text-foreground underline-offset-2 hover:underline">
              Config
            </a>{" "}
            first. The market scan is <span className="text-foreground">free</span>. You only spend tokens when you
            choose to score a role.
          </p>
          <div className="mt-7">
            <CvIngest />
          </div>
        </div>
      </section>
      <LinkedInPaste />
      <div className="mt-6">
        <OnboardingProgress compact />
      </div>
    </div>
  );
}
