"use client";

import { useEffect, useState } from "react";
import { Shield, Users, Key, Copy, Check, Eye, EyeOff, Loader2, Globe, Clock } from "lucide-react";

type AdminUser = {
  id: string; email: string; role: string; provider: string; createdAt: string; lastIp: string | null;
  apiKeys: Record<string,string>; apiKeysRaw: Record<string,string>;
};

export function AdminPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string>("");

  async function load() {
    setLoading(true); setErr("");
    try {
      const r = await fetch("/api/admin/users");
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed");
      setUsers(j.users || []);
    } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
    setLoading(false);
  }
  useEffect(() => { void load(); }, []);

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  }

  if (loading) return <div className="flex items-center gap-2 py-6 text-sm text-muted"><Loader2 className="size-4 animate-spin"/> Loading admin panel…</div>;
  if (err) {
    if (err.includes("Admin only")) return null; // hide for non-admins
    return <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{err}</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground"><Shield className="size-4 text-[#00C7E8]" /> Admin — Users, API keys & IPs</h3>
      <p className="text-xs text-muted">Only visible to <span className="font-mono text-foreground">evilcurious6@gmail.com</span>. Shows who created accounts, their provider API keys (click to copy), and last IP.</p>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-hover/50 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            <tr>
              <th className="px-3 py-2">User</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Created</th>
              <th className="px-3 py-2">Last IP</th>
              <th className="px-3 py-2">API Keys</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t border-border/50">
                <td className="px-3 py-2.5">
                  <div className="font-medium text-foreground">{u.email}</div>
                  <div className="font-mono text-[11px] text-faint">{u.provider || "local"} · {u.id.slice(0,8)}</div>
                </td>
                <td className="px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${u.role==="admin" ? "bg-[#00C7E8] text-[#04131A]" : "bg-surface-hover text-muted"}`}>{u.role}</span></td>
                <td className="px-3 py-2 text-xs text-muted"><span className="inline-flex items-center gap-1"><Clock className="size-3"/>{new Date(u.createdAt).toLocaleDateString()}</span></td>
                <td className="px-3 py-2 font-mono text-xs"><span className="inline-flex items-center gap-1 text-muted"><Globe className="size-3"/>{u.lastIp || "—"}</span></td>
                <td className="px-3 py-2">
                  {Object.keys(u.apiKeysRaw || {}).length ? (
                    <div className="space-y-1">
                      {Object.entries(u.apiKeysRaw as Record<string,string>).map(([prov, raw]) => (
                        <div key={prov} className="flex items-center gap-1.5">
                          <span className="rounded bg-surface-hover px-1.5 py-0.5 font-mono text-[11px]">{prov}</span>
                          <span className="font-mono text-xs">{showKeys[u.id+prov] ? raw : (u.apiKeys as Record<string,string>)[prov]}</span>
                          <button type="button" onClick={()=>setShowKeys(s=>({...s, [u.id+prov]: !s[u.id+prov]}))} className="text-faint hover:text-foreground">{showKeys[u.id+prov] ? <EyeOff className="size-3.5"/> : <Eye className="size-3.5"/>}</button>
                          <button type="button" onClick={()=>copy(raw, u.id+prov)} className="text-faint hover:text-foreground">{copied===u.id+prov ? <Check className="size-3.5 text-emerald-500"/> : <Copy className="size-3.5"/>}</button>
                        </div>
                      ))}
                    </div>
                  ) : <span className="text-xs text-faint">No keys</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 text-xs text-faint"><Users className="size-3.5"/> {users.length} total user(s)</div>
    </div>
  );
}
