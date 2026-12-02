import { NextResponse } from "next/server";
import { createUser, signToken, getUserByEmail } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { email, password, repeatPassword } = await req.json().catch(() => ({})) as { email?: string; password?: string; repeatPassword?: string };
  if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  if (repeatPassword !== undefined && password !== repeatPassword) return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const res = createUser({ email, password, ip });
  if (!res.ok) return NextResponse.json({ error: (res as { error: string }).error }, { status: 409 });
  const u = (res as { user: { id: string; email: string; role: string } }).user;
  const token = signToken({ id: u.id, email: u.email, role: u.role });
  const response = NextResponse.json({ ok: true, user: { id: u.id, email: u.email, role: u.role } });
  response.cookies.set("devzard_token", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  response.cookies.set("devzard_user", JSON.stringify({ id: u.id, email: u.email, role: u.role }), { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  return response;
}
