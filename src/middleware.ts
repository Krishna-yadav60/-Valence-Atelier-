import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/auth/session";
import { isSameOriginRequest } from "@/lib/security/csrf";

function withSecurityResponseHeaders(
  response: NextResponse,
  request: NextRequest
): NextResponse {
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "");
  if (proto === "https") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/payments/webhook") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method.toUpperCase())
  ) {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 }
      );
    }
  }

  if (pathname === "/admin/login") {
    const existing = await getAdminSessionFromRequest(request);
    if (existing) {
      return withSecurityResponseHeaders(
        NextResponse.redirect(new URL("/admin", request.url)),
        request
      );
    }
    return withSecurityResponseHeaders(NextResponse.next(), request);
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const session = await getAdminSessionFromRequest(request);
    if (!session) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return withSecurityResponseHeaders(
        NextResponse.redirect(loginUrl),
        request
      );
    }
  }

  return withSecurityResponseHeaders(NextResponse.next(), request);
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
