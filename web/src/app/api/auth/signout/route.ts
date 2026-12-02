import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const r = NextResponse.json({ ok: true });
  r.cookies.delete("devzard_token");
  r.cookies.delete("devzard_user");
  return r;
}
