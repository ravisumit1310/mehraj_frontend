//Added by Sumit K || 2026-12-06 || Access and SEO update
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!path.startsWith("/admin")) {
    const headers = new Headers(request.headers);
    headers.set("x-mehraaj-path", path);
    return NextResponse.next({ request: { headers } });
  }
  if (path === "/admin/login" || path === "/admin") return NextResponse.next();
  const session = request.cookies.get("mehraaj_session")?.value;
  if (!session) return NextResponse.redirect(new URL("/admin/login", request.url));

  try {
    const api = process.env.INTERNAL_API_URL || "http://127.0.0.1:8080";
    const result = await fetch(`${api}/api/access/page?path=${encodeURIComponent(path)}`, {
      headers: { Cookie: `mehraaj_session=${session}` },
      cache: "no-store",
    });
    if (result.ok) return NextResponse.next();
    if (result.status === 401) return NextResponse.redirect(new URL("/admin/login", request.url));
    if (result.status === 403) return new NextResponse("Access denied", { status: 403 });
  } catch {
    // A failed access check must not expose a protected page.
  }
  return new NextResponse("Access check unavailable", { status: 503 });
}

export const config = { matcher: "/((?!api|_next|.*\\..*).*)" };
