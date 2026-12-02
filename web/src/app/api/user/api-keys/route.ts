import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, getUserById, setUserApiKey } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: "Invalid" }, { status: 401 });
  const u = getUserById(payload.id);
  if (!u) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const keys = (u.apiKeys || {}) as Record<string,string>;
  const masked = Object.fromEntries(Object.entries(keys).map(([k,v]) => [k, typeof v==="string" && v.length>8 ? v.slice(0,4)+"••••"+v.slice(-4) : v]));
  const has = Object.fromEntries(Object.keys(keys).map(k => [k, true]));
  return NextResponse.json({ masked, has, providers: ["openai","anthropic","google","openrouter"] });
}

export async function POST(req: Request) {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: "Invalid" }, { status: 401 });
  const body = await req.json().catch(()=>null) as Record<string,string>|null;
  if (!body) return NextResponse.json({ error: "bad json" }, { status: 400 });
  for (const [k,v] of Object.entries(body)) {
    if (["openai","anthropic","google","openrouter"].includes(k)) setUserApiKey(payload.id, k, v.trim());
  }
  const u = getUserById(payload.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: "Invalid" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const provider = searchParams.get("provider");
  if (!provider) return NextResponse.json({ error: "provider required" }, { status: 400 });
  setUserApiKey(payload.id, provider, "");
  return NextResponse.json({ ok: true });
}
