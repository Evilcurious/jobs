import { NextResponse } from "next/server";
import { readKeys, writeKeys, maskedKeys, PROVIDER_ENV } from "@/lib/api-keys-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const masked = maskedKeys();
  const has = Object.fromEntries(Object.keys(PROVIDER_ENV).map((k) => [k, !!(masked as Record<string,string>)[k]]));
  // also report env presence (without value) so UI can show "via .env"
  const viaEnv = Object.fromEntries(
    Object.entries(PROVIDER_ENV).map(([prov, envName]) => [prov, !!process.env[envName]]),
  );
  return NextResponse.json({ masked, has, viaEnv, providers: Object.keys(PROVIDER_ENV) });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, string> | null;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "bad json" }, { status: 400 });
  const patch: Record<string, string> = {};
  for (const k of Object.keys(PROVIDER_ENV)) {
    if (k in body) {
      const v = body[k];
      if (typeof v !== "string") continue;
      const trimmed = v.trim();
      // allow clearing with empty string
      patch[k] = trimmed;
    }
  }
  if (!Object.keys(patch).length) return NextResponse.json({ error: "no keys provided" }, { status: 400 });
  const next = writeKeys(patch);
  const masked = maskedKeys();
  return NextResponse.json({ ok: true, masked, saved: Object.keys(patch) });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const provider = searchParams.get("provider");
  if (!provider || !(provider in PROVIDER_ENV)) return NextResponse.json({ error: "unknown provider" }, { status: 400 });
  writeKeys({ [provider]: "" });
  return NextResponse.json({ ok: true });
}
