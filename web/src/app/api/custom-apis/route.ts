import { NextResponse } from "next/server";
import { listCustomApis, upsertCustomApi, deleteCustomApi, readCustomApis } from "@/lib/custom-apis-store.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() { return NextResponse.json(readCustomApis()); }
export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as any;
  if (!body?.baseUrl || !body?.name) return NextResponse.json({ error: "name and baseUrl required" }, { status: 400 });
  const entry = {
    id: body.id || body.baseUrl.replace(/[^a-z0-9]/gi, "-").slice(0, 32) + "-" + Date.now().toString(36),
    name: String(body.name).trim(),
    baseUrl: String(body.baseUrl).trim().replace(/\/+$/, ""),
    model: String(body.model || "").trim(),
    apiKey: String(body.apiKey || "").trim(),
    headers: body.headers || {},
    enabled: body.enabled !== false,
    provider: "openai-compat",
  };
  const list = upsertCustomApi(entry);
  return NextResponse.json({ ok: true, apis: list });
}
export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const list = deleteCustomApi(id);
  return NextResponse.json({ ok: true, apis: list });
}
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null) as any;
  const baseUrl = body?.baseUrl;
  const apiKey = body?.apiKey;
  const model = body?.model || "gpt-4o-mini";
  if (!baseUrl) return NextResponse.json({ error: "baseUrl required" }, { status: 400 });
  try {
    const r = await fetch(`${baseUrl.replace(/\/+$/, "")}/models`, { headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {} });
    if (r.ok) return NextResponse.json({ ok: true, status: r.status, preview: (await r.text()).slice(0, 500) });
    const r2 = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
      body: JSON.stringify({ model, messages: [{ role: "user", content: "ping" }], max_tokens: 5 }),
    });
    return NextResponse.json({ ok: r2.ok, status: r2.status, preview: (await r2.text()).slice(0, 500) });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }, { status: 502 }); }
}
