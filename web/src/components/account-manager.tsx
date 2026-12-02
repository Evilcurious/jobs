"use client";

import { useEffect, useState } from "react";
import { Mail, Lock, Eye, EyeOff, Loader2, Check, Shield, LogOut } from "lucide-react";

export function AccountManager() {
  const [user, setUser] = useState<{ email: string; role?: string } | null>(null);
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(j => {
      if (j.user) { setUser(j.user); setEmail(j.user.email); }
    });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    if (newPassword && newPassword !== repeat) { setErr("New passwords do not match"); return; }
    if (newPassword && newPassword.length < 6) { setErr("New password must be at least 6 chars"); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/auth/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, currentPassword: currentPassword || undefined, newPassword: newPassword || undefined }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Update failed");
      setMsg("Account updated ✓");
      setCurrentPassword(""); setNewPassword(""); setRepeat("");
      if (j.user) setUser(j.user);
    } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); }
  }

  async function signout() {
    await fetch("/api/auth/signout", { method: "POST" });
    location.href = "/login";
  }

  if (!user) return <div className="rounded-xl border border-border bg-surface/40 p-4 text-sm text-muted">Not signed in — <a href="/login" className="text-brand underline">Sign in</a></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Shield className="size-4 text-brand" /> Account — manage email & password</h3>
        {user.role === "admin" && <span className="rounded-full bg-[#00C7E8] px-2 py-0.5 text-[10px] font-bold text-[#04131A]">ADMIN</span>}
      </div>
      <div className="rounded-xl border border-border bg-surface/60 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Signed in as <span className="font-medium text-foreground">{user.email}</span></span>
          <button type="button" onClick={signout} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs hover:bg-surface-hover"><LogOut className="size-3.5" /> Sign out</button>
        </div>
        {msg && <div className="mt-3 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600">{msg}</div>}
        {err && <div className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">{err}</div>}
        <form onSubmit={save} className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Email</span>
            <div className="relative"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" /><input value={email} onChange={e=>setEmail(e.target.value)} type="email" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand/40" /></div>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">Current password <span className="font-normal text-faint">(required to change password)</span></span>
            <div className="relative"><Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" /><input value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} type={show ? "text" : "password"} placeholder="••••••••" className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm outline-none focus:border-brand/40" /><button type="button" onClick={()=>setShow(s=>!s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-faint">{show ? <EyeOff className="size-4"/> : <Eye className="size-4"/>}</button></div>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1 block text-xs font-medium text-muted">New password</span><input value={newPassword} onChange={e=>setNewPassword(e.target.value)} type={show ? "text" : "password"} placeholder="Leave blank to keep" className="w-full rounded-xl border border-border bg-surface py-2.5 px-3 text-sm outline-none focus:border-brand/40" /></label>
            <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Repeat new password</span><input value={repeat} onChange={e=>setRepeat(e.target.value)} type={show ? "text" : "password"} placeholder="Repeat" className="w-full rounded-xl border border-border bg-surface py-2.5 px-3 text-sm outline-none focus:border-brand/40" /></label>
          </div>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#00C7E8] px-5 py-2.5 text-sm font-semibold text-[#04131A] hover:bg-[#0AE6FF] disabled:opacity-50">{busy ? <Loader2 className="size-4 animate-spin"/> : <Check className="size-4"/>} Save changes</button>
        </form>
      </div>
    </div>
  );
}
