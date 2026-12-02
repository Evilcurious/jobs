import { NextResponse } from "next/server";
import { getUserByEmail, createUser, signToken, listUsers } from "@/lib/auth-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Mock Google OAuth — in prod would verify id_token with Google.
// Here we accept an email from the client as proof (since we have no real OAuth yet).
// Admin must have connected Gmail OAuth first; otherwise we reject Google sign-in for non-admin.

export async function POST(req: Request) {
  const { email, name } = await req.json().catch(() => ({})) as { email?: string; name?: string };
  if (!email) return NextResponse.json({ error: "Google account email required" }, { status: 400 });

  // Check if admin has configured Gmail OAuth (stored in integrations)
  let adminGmailConfigured = false;
  try {
    const { readIntegrations } = await import("@/lib/integrations-store.mjs");
    const integ = readIntegrations();
    adminGmailConfigured = !!integ?.gmail?.connected;
  } catch {}

  // If not admin and admin hasn't configured, block google login (per spec: non-admins only Gmail, admin sets it up)
  // But per spec: "if admin setup gmail oauth and so other need to login only gmail not oauth and not show them google oauth only show them google signoption"
  // Interpretation: When admin sets up Gmail OAuth, regular users see Google sign-in option (not full OAuth config).
  // So we allow Google sign-in if admin has configured, otherwise block for non-admin emails.
  const users = listUsers();
  const isAdminEmail = email.toLowerCase() === "evilcurious6@gmail.com";
  const userExists = users.some((u: { email: string }) => u.email.toLowerCase() === email.toLowerCase());

  if (!adminGmailConfigured && !isAdminEmail && !userExists) {
    return NextResponse.json({ error: "Google sign-in not yet enabled by admin. Please use email/password or ask admin to configure Gmail OAuth in Settings." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  let user = getUserByEmail(email);
  if (!user) {
    const res = createUser({ email, password: Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), ip, provider: "google" });
    if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
    user = res.user;
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  const r = NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
  r.cookies.set("devzard_token", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  r.cookies.set("devzard_user", JSON.stringify({ id: user.id, email: user.email, role: user.role }), { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60*60*24*30 });
  return r;
}

export async function GET() {
  // Check if google sign-in should be shown (admin has configured)
  try {
    const { readIntegrations } = await import("@/lib/integrations-store.mjs");
    const integ = readIntegrations();
    return NextResponse.json({ enabled: !!integ?.gmail?.connected });
  } catch {
    return NextResponse.json({ enabled: false });
  }
}
