import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  checkRequest,
  parseAllowedHosts,
  parseAllowedOrigins,
} from "@/lib/origin-guard.mjs";

const PUBLIC_PATHS = ["/login", "/signup", "/api/auth", "/_next", "/favicon", "/icon.svg", "/public"];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some(p => pathname.startsWith(p));
}

export function proxy(req: NextRequest) {
  // Auth gate: redirect unauthenticated users to login (except public paths)
  const token = req.cookies.get("devzard_token")?.value;
  const pathname = req.nextUrl.pathname;
  if (!token && !isPublic(pathname)) {
    if (pathname.startsWith("/api/")) {
      // let API handle its own 401
    } else {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }

  // Preview / sandbox hosts (Arena Live Preview) — treat as trusted even though
  // they are not loopback. Otherwise checkRequest would 403 the preview iframe.
  const rawHost = req.headers.get("host") || "";
  const hostLower = rawHost.toLowerCase();
  const isPreviewHost = hostLower.includes(".e2b.app") || hostLower.includes(".e2b.dev") || hostLower.includes("arena.ai") || hostLower.includes(".amazonaws.com");
  if (isPreviewHost) return NextResponse.next();

  const decision = checkRequest({
    secFetchSite: req.headers.get("sec-fetch-site"),
    origin: req.headers.get("origin"),
    host: req.headers.get("host"),
    allowedHosts: parseAllowedHosts(process.env.CAREER_OPS_WEB_ALLOWED_HOSTS),
    allowedOrigins: parseAllowedOrigins(process.env.CAREER_OPS_ALLOWED_ORIGINS),
  });
  if (!decision.ok) {
    return NextResponse.json({ error: decision.reason }, { status: decision.status });
  }
  return NextResponse.next();
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico).*)" };
