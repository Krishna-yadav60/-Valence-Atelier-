import type { Metadata } from "next";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Valence Atelier — Global Digital Engineering & Creative Studio",
    template: "%s | Valence Atelier",
  },
  description:
    "Bespoke websites, SaaS platforms, mobile applications, and AI automation built around your business. Serving ambitious organizations across the US, UK, Canada, Europe, UAE, Singapore, and Australia.",
  keywords: [
    "custom website development",
    "bespoke digital agency",
    "SaaS development",
    "mobile app development",
    "AI business automation",
    "enterprise web engineering",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Valence Atelier",
    title: "Valence Atelier — Digital Experiences Built Around Your Business",
    description:
      "Your vision. Our creativity. Technology built around your business. Custom websites, web & mobile applications, SaaS, and automation worldwide.",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Valence Atelier",
    description:
      "Global digital engineering studio creating custom websites, e-commerce platforms, SaaS applications, mobile apps, and AI business automation.",
    url: siteUrl,
    areaServed: [
      "United States",
      "United Kingdom",
      "Canada",
      "Australia",
      "Germany",
      "France",
      "United Arab Emirates",
      "Singapore",
      "Netherlands",
    ],
    serviceType: [
      "Website Development",
      "E-commerce Development",
      "Web Application Development",
      "Mobile Application Development",
      "SaaS Development",
      "AI Integration",
      "UI/UX Design",
      "Business Automation",
    ],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Syne:wght@500;600;700;800&display=swap"
        />
      </head>
      <body className="bg-charcoal text-cream font-sans antialiased">
        <NavigationProgress />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
