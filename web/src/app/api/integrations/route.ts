import { NextResponse } from "next/server";
import { INTEGRATIONS, readIntegrations } from "@/lib/integrations-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const data = readIntegrations();
  const providers = Object.keys(INTEGRATIONS).map((id) => {
    const meta = (INTEGRATIONS as Record<string, { label:string; description:string; scopes:string[]; env:string }>)[id];
    const entry = data[id];
    const viaEnv = !!process.env[meta.env];
    return {
      id,
      label: meta.label,
      description: meta.description,
      scopes: meta.scopes,
      env: meta.env,
      connected: !!(entry?.connected || viaEnv),
      viaEnv: viaEnv && !entry?.connected,
      config: entry || null,
    };
  });
  return NextResponse.json({ providers, raw: data });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { provider?: string; action?: string; config?: Record<string, string> } | null;
  if (!body?.provider || !(body.provider in INTEGRATIONS)) return NextResponse.json({ error: "unknown provider" }, { status: 400 });
  const { provider, action, config } = body;
  const { writeIntegration } = await import("@/lib/integrations-store.mjs");
  if (action === "disconnect") {
    const next = writeIntegration(provider, null as unknown as Record<string, string>);
    return NextResponse.json({ ok: true, providers: next });
  }
  if (action === "connect") {
    // In production this would start OAuth; here we simulate a connected state with provided config
    const patch: Record<string, unknown> = {
      connected: true,
      email: config?.email || config?.account || "",
      ...config,
      connectedAt: new Date().toISOString(),
    };
    const next = writeIntegration(provider, patch);
    return NextResponse.json({ ok: true, providers: next[provider] });
  }
  if (action === "update") {
    const next = writeIntegration(provider, config || {});
    return NextResponse.json({ ok: true, providers: next[provider] });
  }
  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const provider = searchParams.get("provider");
  if (!provider || !(provider in INTEGRATIONS)) return NextResponse.json({ error: "unknown provider" }, { status: 400 });
  const { writeIntegration } = await import("@/lib/integrations-store.mjs");
  writeIntegration(provider, null as unknown as Record<string, string>);
  return NextResponse.json({ ok: true });
}
