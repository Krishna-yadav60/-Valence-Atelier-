"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  Clock,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  Radar,
  Send,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/intelligence", label: "Global Lead Intelligence", icon: Radar },
  { href: "/admin/businesses", label: "Discovered Businesses", icon: Building2 },
  { href: "/admin/crm", label: "CRM Pipeline", icon: Users },
  { href: "/admin/outreach", label: "Outreach Manager", icon: Send },
  { href: "/admin/inquiries", label: "Project Inquiries", icon: Inbox },
  { href: "/admin/analytics", label: "Website Analytics", icon: BarChart3 },
  { href: "/admin/integrations", label: "API Integrations", icon: Plug },
  { href: "/admin/automation", label: "Automation Settings", icon: Clock },
  { href: "/admin/portfolio", label: "Portfolio Management", icon: Briefcase },
  { href: "/admin/settings", label: "Account Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const NavContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#0C0C09] text-cream">
      <div>
        <div className="border-b border-cream/10 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center border border-sage/60 bg-charcoal font-display text-xs font-bold text-sage">
              VA
            </span>
            <div>
              <span className="block font-display text-sm font-bold tracking-wide text-cream">
                Lead Intelligence
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-ash">
                Operations Console
              </span>
            </div>
          </Link>
        </div>

        <nav className="space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 text-xs transition-colors ${
                  active
                    ? "border-l-2 border-sage bg-sage/10 font-medium text-cream"
                    : "text-ash hover:bg-charcoal-deep hover:text-cream"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-sage" : "text-ash"}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-cream/10 p-4 space-y-2">
        <Link
          href="/"
          className="flex items-center justify-between border border-cream/15 px-3 py-2 font-mono text-[11px] text-cream/80 hover:border-sage hover:text-sage"
        >
          <span>Public Studio Site</span>
          <Activity className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 border border-cream/10 px-3 py-2 font-mono text-[11px] text-ash hover:border-red-500/40 hover:text-red-300"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-charcoal text-cream">
      <aside className="hidden w-64 shrink-0 border-r border-cream/10 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <NavContent />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-cream/15 bg-[#0C0C09]">
            <NavContent />
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/60"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-cream/10 bg-[#0D0D0A] px-5 py-3.5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="border border-cream/20 p-2 text-cream lg:hidden"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-sage">
              Valence Atelier · Command Surface
            </span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px] text-ash">
            <span className="hidden sm:inline">Live DB Telemetry</span>
            <Link
              href="/admin/intelligence"
              className="border border-sage/50 bg-sage/10 px-3 py-1.5 text-sage hover:bg-sage hover:text-charcoal"
            >
              + Discover Leads
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
