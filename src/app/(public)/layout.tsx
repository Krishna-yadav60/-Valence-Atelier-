import { LocaleSuggestionBanner } from "@/components/i18n/LocaleSuggestionBanner";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { PageTracker } from "@/components/public/PageTracker";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SmoothScrollProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-sage focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-charcoal"
      >
        Skip to main content
      </a>
      <PageTracker />
      <SiteHeader />
      <main id="main-content" className="min-h-screen">
        {children}
      </main>
      <LocaleSuggestionBanner />
      <SiteFooter />
    </SmoothScrollProvider>
  );
}
