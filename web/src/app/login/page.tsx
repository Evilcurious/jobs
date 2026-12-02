"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, Loader2, Globe, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    fetch("/api/auth/google").then(r => r.json()).then(j => setGoogleEnabled(!!j.enabled)).catch(() => {});
    fetch("/api/auth/me").then(r => r.json()).then(j => { if (j.user) router.push("/"); }).catch(() => {});
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/auth/signin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Login failed");
      router.push("/");
    } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); }
  }

  async function googleLogin() {
    const gmail = prompt("Enter your Google email (mock OAuth — in production this is real Google OAuth):");
    if (!gmail) return;
    setBusy(true);
    try {
      const r = await fetch("/api/auth/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: gmail }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Google sign-in failed");
      router.push("/");
    } catch (e) { setErr(e instanceof Error ? e.message : "Google sign-in failed"); } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[46%] flex-col justify-between bg-[#080C18] p-10 lg:flex">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white">
            <svg viewBox="0 0 96 96" width={28} height={28} className="block"><rect width="96" height="96" rx="18" fill="#080C18"/><path d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z" fill="white"/><path d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z" fill="white"/><path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8"/></svg>
          </span>
          <div className="leading-none">
            <div className="text-[18px] font-black tracking-[0.18em] text-white">DEVZARD</div>
            <div className="font-mono text-[9px] font-semibold tracking-[0.16em] text-[#00C7E8]">TALENT × OPPORTUNITY</div>
          </div>
        </Link>
        <div>
          <h1 className="text-[36px] font-black leading-[0.95] tracking-tight text-white">Where talent<br />meets<br /><span className="text-[#00C7E8]">opportunity.</span></h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">Local-first career workspace. Discover roles, score fit, ship applications — all on your machine.</p>
          <div className="mt-8 flex items-center gap-2 text-xs text-white/40">
            <span className="h-2 w-2 rounded-full bg-[#00C7E8] shadow-[0_0_8px_#00C7E8]" /> Trusted locally · Your data stays with you
          </div>
        </div>
        <div className="font-mono text-xs text-white/30">© {new Date().getFullYear()} Devzard</div>
      </div>
      <div className="flex flex-1 items-center justify-center bg-[#F2F5F8] p-6 dark:bg-[#0F1A2A] lg:p-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#080C18]"><svg viewBox="0 0 96 96" width={28} height={28} className="block"><rect width="96" height="96" rx="18" fill="#080C18"/><path d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z" fill="white"/><path d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z" fill="white"/><path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8"/></svg></span>
            <div><div className="text-sm font-black tracking-[0.16em]">DEVZARD</div><div className="font-mono text-[10px] text-[#00C7E8]">TALENT × OPPORTUNITY</div></div>
          </div>
          <div className="rounded-[20px] border border-black/5 bg-white p-7 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-[#0F1A2A]">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="mt-1 text-sm text-muted">Sign in to your Devzard workspace</p>
            {err && <div className="mt-4 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600">{err}</div>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted">Email</span>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
                  <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="you@example.com" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm outline-none placeholder:text-faint focus:border-[#00C7E8] focus:ring-2 focus:ring-[#00C7E8]/20" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-muted">Password</span>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
                  <input value={password} onChange={e=>setPassword(e.target.value)} type={show ? "text" : "password"} required placeholder="••••••••" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm outline-none placeholder:text-faint focus:border-[#00C7E8] focus:ring-2 focus:ring-[#00C7E8]/20" />
                  <button type="button" onClick={()=>setShow(s=>!s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-faint hover:text-foreground">{show ? <EyeOff className="size-4"/> : <Eye className="size-4"/>}</button>
                </div>
              </label>
              <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00C7E8] py-3 text-sm font-semibold text-[#04131A] shadow-[0_4px_16px_rgba(0,199,232,0.3)] hover:bg-[#0AE6FF] disabled:opacity-50">
                {busy ? <Loader2 className="size-4 animate-spin"/> : null} Sign in <ArrowRight className="size-4" />
              </button>
            </form>
            {googleEnabled && (
              <>
                <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-border" /><span className="text-xs text-faint">or</span><div className="h-px flex-1 bg-border" /></div>
                <button type="button" onClick={googleLogin} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface py-3 text-sm font-medium hover:bg-surface-hover">
                  <Globe className="size-4" /> Sign in with Google
                </button>
                <p className="mt-2 text-center text-xs text-faint">Admin has enabled Google sign-in</p>
              </>
            )}
            <p className="mt-6 text-center text-sm text-muted">No account? <Link href="/signup" className="font-medium text-[#00A8C5] hover:underline">Create one</Link></p>
            <div className="mt-6 rounded-xl bg-[#00C7E8]/10 px-3 py-2 text-xs leading-relaxed text-muted dark:bg-[#00C7E8]/[0.08]">
              <span className="font-medium text-foreground">Admin:</span> evilcurious6@gmail.com / admin123 — admin sees all users, their API keys & IP. Grant Gmail OAuth in Settings → Integrations to unlock Google sign-in for others.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
