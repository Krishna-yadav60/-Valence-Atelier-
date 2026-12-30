import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Syne,
} from "next/font/google";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { LocaleCurrencyProvider } from "@/components/i18n/LocaleCurrencyContext";
import { CookieConsent } from "@/components/legal/CookieConsent";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import { STUDIO_CONTACT } from "@/lib/constants/contact";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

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
    locale: "en_IN",
    url: siteUrl,
    siteName: "Valence Atelier",
    title: "Valence Atelier — Digital Experiences Built Around Your Business",
    description:
      "Your vision. Our creativity. Technology built around your business. Custom websites, web & mobile applications, SaaS, and automation worldwide from India (INR base, 195 markets).",
    images: [
      {
        url: "/og-valence-atelier.png",
        width: 1200,
        height: 630,
        alt: "Valence Atelier — Global Digital Product Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Valence Atelier — Digital Experiences Built Around Your Business",
    description:
      "Custom websites, web & mobile applications, SaaS, and AI automation built around your vision.",
    images: ["/og-valence-atelier.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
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
    email: STUDIO_CONTACT.email,
    telephone: STUDIO_CONTACT.phone,
    sameAs: [STUDIO_CONTACT.instagram],
    areaServed: "Worldwide (195 Markets)",
    priceRange: "INR (Base Currency) / Multi-currency international invoicing",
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
    <html
      lang="en"
      className={`${syne.variable} ${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="bg-charcoal text-cream font-sans antialiased">
        <LocaleCurrencyProvider>
          <NavigationProgress />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          {children}
          <GoogleAnalytics />
          <CookieConsent />
        </LocaleCurrencyProvider>
      </body>
    </html>
  );
}
