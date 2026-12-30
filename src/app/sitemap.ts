import type { MetadataRoute } from "next";
import { AGENCY_SERVICES, SEO_LANDING_PAGES } from "@/lib/constants/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes = [
    "",
    "/services",
    "/work",
    "/about",
    "/contact",
    "/checkout",
    "/privacy-policy",
    "/terms-and-conditions",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.85,
  }));

  const serviceRoutes = AGENCY_SERVICES.map((svc) => ({
    url: `${baseUrl}/services/${svc.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const marketRoutes = SEO_LANDING_PAGES.map((page) => ({
    url: `${baseUrl}/services/${page.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...serviceRoutes, ...marketRoutes];
}
