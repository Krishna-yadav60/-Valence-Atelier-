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
      <PageTracker />
      <SiteHeader />
      <main className="min-h-screen">{children}</main>
      <SiteFooter />
    </SmoothScrollProvider>
  );
}
