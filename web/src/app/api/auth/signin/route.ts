import { NextResponse } from "next/server";
import { verifyUser, signToken, getUserByEmail } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({})) as { email?: string; password?: string };
  if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  const u = verifyUser(email, password);
  if (!u) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  const token = signToken({ id: u.id, email: u.email, role: u.role });
  const response = NextResponse.json({ ok: true, user: { id: u.id, email: u.email, role: u.role } });
  response.cookies.set("devzard_token", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  response.cookies.set("devzard_user", JSON.stringify({ id: u.id, email: u.email, role: u.role }), { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  return response;
}
