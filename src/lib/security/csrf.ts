import type { NextRequest } from "next/server";

/**
 * Verifies same-origin request provenance to mitigate CSRF across browser API mutations.
 * Rejects mismatched Origin, Referer, or explicit cross-site Sec-Fetch-Site headers.
 */
export function isSameOriginRequest(req: NextRequest): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite.toLowerCase() === "cross-site") {
    return false;
  }

  const forwardedHost = req.headers.get("x-forwarded-host");
  const rawHost = forwardedHost || req.headers.get("host") || "";
  const allowedHosts = new Set<string>();
  if (rawHost) {
    allowedHosts.add(rawHost.toLowerCase());
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // ignore invalid site URL configuration
    }
  }

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (allowedHosts.size === 0) return false;
      return allowedHosts.has(originHost);
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      if (allowedHosts.size === 0) return false;
      return allowedHosts.has(refererHost);
    } catch {
      return false;
    }
  }

  return true;
}
