import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, getUserById, updateUser, verifyUser } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const token = (await cookies()).get("devzard_token")?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  const { email, currentPassword, newPassword } = await req.json().catch(() => ({})) as { email?: string; currentPassword?: string; newPassword?: string };
  const u = getUserById(payload.id);
  if (!u) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // if changing password, verify current
  if (newPassword) {
    if (!currentPassword) return NextResponse.json({ error: "Current password required" }, { status: 400 });
    if (!verifyUser(u.email, currentPassword)) return NextResponse.json({ error: "Current password incorrect" }, { status: 401 });
    if (newPassword.length < 6) return NextResponse.json({ error: "New password must be at least 6 chars" }, { status: 400 });
  }

  const patch: Record<string, string> = {};
  if (email && email !== u.email) patch.email = email;
  if (newPassword) patch.password = newPassword;
  if (!Object.keys(patch).length) return NextResponse.json({ ok: true, user: { id: u.id, email: u.email, role: u.role } });
  const updated = updateUser(u.id, patch);
  return NextResponse.json({ ok: true, user: { id: updated.id, email: updated.email, role: updated.role } });
}
