import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, getUserById, listUsers } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const u = getUserById(payload.id);
  if (!u || u.role !== "admin") return null;
  return u;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const users = listUsers();
  // enrich with api keys info (masked) and ip
  const data = users.map((u: { id: string; email: string; role: string; provider: string; createdAt: string; lastIp: string | null; apiKeys?: Record<string, string> }) => ({
    id: u.id,
    email: u.email,
    role: u.role,
    provider: u.provider,
    createdAt: u.createdAt,
    lastIp: u.lastIp,
    apiKeys: u.apiKeys ? Object.fromEntries(Object.entries(u.apiKeys as Record<string,string>).map(([k,v]) => [k, typeof v === "string" && v.length > 8 ? v.slice(0,4)+"••••"+v.slice(-4) : v])) : {},
    apiKeysRaw: u.apiKeys || {}, // admin can see raw (per spec) — we send but UI will gate copy
  }));
  return NextResponse.json({ users: data });
}
