"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(j => { if (j.user) router.push("/"); }).catch(() => {});
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (password !== repeat) { setErr("Passwords do not match"); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, repeatPassword: repeat }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Signup failed");
      router.push("/");
    } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[46%] flex-col justify-between bg-[#080C18] p-10 lg:flex">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white"><svg viewBox="0 0 96 96" width={28} height={28} className="block"><rect width="96" height="96" rx="18" fill="#080C18"/><path d="M 16 14 L 16 72 L 40.5 72 L 49 63.5 L 31.5 63.5 L 27.5 63.5 L 27.5 22.5 L 39.5 31.5 L 42.5 38.5 L 45.5 44.5 L 52.5 34 L 49.5 28 L 36 14 Z" fill="white"/><path d="M 37 14 L 88 14 L 78.5 24.5 L 57.5 24.5 L 47 24.5 L 37 14 Z M 79.5 24.5 L 42.5 72 L 38 76 L 79.5 76 L 87.5 67 L 66.5 67 L 62.5 67 L 79.5 40.5 L 82 36 L 79.5 24.5 Z" fill="white"/><path d="M 30.5 63.5 L 54.5 33.5 L 61.5 27.5 L 63.5 27.5 L 64 28.5 L 38.5 63.5 Z" fill="#00C7E8"/></svg></span>
          <div className="leading-none"><div className="text-[18px] font-black tracking-[0.18em] text-white">DEVZARD</div><div className="font-mono text-[9px] font-semibold tracking-[0.16em] text-[#00C7E8]">TALENT × OPPORTUNITY</div></div>
        </Link>
        <div>
          <h1 className="text-[36px] font-black leading-[0.95] tracking-tight text-white">Build your<br />future<br /><span className="text-[#00C7E8]">faster.</span></h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">Create your local-first workspace — CVs, pipeline, docs all on your machine.</p>
        </div>
        <div className="font-mono text-xs text-white/30">© {new Date().getFullYear()} Devzard</div>
      </div>
      <div className="flex flex-1 items-center justify-center bg-[#F2F5F8] p-6 dark:bg-[#0F1A2A] lg:p-10">
        <div className="w-full max-w-[420px]">
          <div className="rounded-[20px] border border-black/5 bg-white p-7 shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-[#0F1A2A]">
            <h2 className="text-xl font-bold tracking-tight">Create account</h2>
            <p className="mt-1 text-sm text-muted">Join Devzard — local-first, your data stays with you</p>
            {err && <div className="mt-4 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600">{err}</div>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Email</span>
                <div className="relative"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" /><input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="you@example.com" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#00C7E8] focus:ring-2 focus:ring-[#00C7E8]/20" /></div>
              </label>
              <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Password</span>
                <div className="relative"><Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" /><input value={password} onChange={e=>setPassword(e.target.value)} type={show ? "text" : "password"} required placeholder="••••••••" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm outline-none focus:border-[#00C7E8] focus:ring-2 focus:ring-[#00C7E8]/20" /><button type="button" onClick={()=>setShow(s=>!s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-faint">{show ? <EyeOff className="size-4"/> : <Eye className="size-4"/>}</button></div>
              </label>
              <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Repeat password</span>
                <div className="relative"><Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" /><input value={repeat} onChange={e=>setRepeat(e.target.value)} type={show ? "text" : "password"} required placeholder="••••••••" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#00C7E8] focus:ring-2 focus:ring-[#00C7E8]/20" /></div>
              </label>
              <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00C7E8] py-3 text-sm font-semibold text-[#04131A] shadow-[0_4px_16px_rgba(0,199,232,0.3)] hover:bg-[#0AE6FF] disabled:opacity-50">{busy ? <Loader2 className="size-4 animate-spin"/> : null} Create account <ArrowRight className="size-4" /></button>
            </form>
            <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-medium text-[#00A8C5] hover:underline">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
