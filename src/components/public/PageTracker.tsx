"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasAnalyticsConsent } from "@/lib/analytics/ga4";

export function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (!hasAnalyticsConsent()) return;

    // Defer beacon so telemetry never competes with page navigation
    const timer = setTimeout(() => {
      if (!hasAnalyticsConsent()) return;
      const payload = JSON.stringify({
        eventType: "page_view",
        path: pathname,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      });

      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/analytics/track", blob);
        return;
      }

      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
