import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, getUserById, getUserByEmail } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return NextResponse.json({ error: "Admin only" }, { status: 403 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: "Invalid" }, { status: 401 });
  const admin = getUserById(payload.id);
  if (!admin || admin.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
  const u = getUserById(userId);
  if (!u) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ user: { id: u.id, email: u.email, apiKeys: u.apiKeys || {}, lastIp: u.lastIp, provider: u.provider, createdAt: u.createdAt } });
}
