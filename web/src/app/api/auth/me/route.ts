import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, getUserById } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return NextResponse.json({ user: null });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ user: null });
  const u = getUserById(payload.id);
  if (!u) return NextResponse.json({ user: null });
  return NextResponse.json({ user: { id: u.id, email: u.email, role: u.role } });
}
