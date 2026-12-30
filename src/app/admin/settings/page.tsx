"use client";

import { useEffect, useState } from "react";
import { Database, Download, KeyRound, Receipt, Settings } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";

interface PaymentOrderSummary {
  order_code: string;
  package_name: string;
  base_amount_inr: number;
  transaction_currency: string;
  transaction_amount: number;
  gateway: string;
  gateway_mode: string;
  status: string;
  created_at: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [dbDialect, setDbDialect] = useState("sqlite");
  const [adminEmail, setAdminEmail] = useState("");
  const [backups, setBackups] = useState<string[]>([]);
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrderSummary[]>([]);
  const [backingUp, setBackingUp] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadSettings = () => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings || {});
        setDbDialect(d.dbDialect || "sqlite");
        setAdminEmail(d.admin?.email || "");
        setBackups(d.backups || []);
        setPaymentOrders(d.paymentOrders || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const createServerBackup = async () => {
    setBackingUp(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_backup" }),
      });
      const d = await res.json();
      if (res.ok && d.fileName) {
        setFeedback({
          type: "success",
          message: `Private backup created: ${d.fileName}`,
        });
        loadSettings();
      } else {
        setFeedback({ type: "error", message: d.error || "Failed to create backup." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error creating backup." });
    } finally {
      setBackingUp(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_settings", settings }),
    });
    if (res.ok) setFeedback({ type: "success", message: "Agency settings saved." });
    else setFeedback({ type: "error", message: "Failed to save agency settings." });
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "change_password",
        currentPassword,
        newPassword,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setFeedback({ type: "success", message: "Admin password updated securely." });
    } else {
      setFeedback({ type: "error", message: d.error || "Password update failed." });
    }
  };

  const markNotificationsRead = async () => {
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_notifications_read" }),
    });
    if (res.ok) {
      setFeedback({ type: "success", message: "All notifications marked as read." });
    } else {
      setFeedback({ type: "error", message: "Failed to update notifications." });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
            <Settings className="h-4 w-4" /> Platform Configuration & Backup
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-cream">
            Account Settings
          </h1>
        </div>
        <a
          href="/api/admin/settings?export=backup"
          className="inline-flex items-center gap-2 border border-sage/50 bg-sage/10 px-4 py-2 font-mono text-xs text-sage hover:bg-sage hover:text-charcoal"
        >
          <Download className="h-3.5 w-3.5" /> Export JSON Database Backup
        </a>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={saveSettings}
          className="space-y-4 border border-cream/15 bg-charcoal-deep p-6 text-xs"
        >
          <h2 className="font-mono uppercase tracking-wider text-sage">
            Agency Profile & Automation Defaults
          </h2>
          <div>
            <label className="block text-ash">Agency Name</label>
            <input
              value={settings.agency_name || ""}
              onChange={(e) =>
                setSettings({ ...settings, agency_name: e.target.value })
              }
              className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
            />
          </div>
          <div>
            <label className="block text-ash">Contact Email</label>
            <input
              value={settings.contact_email || ""}
              onChange={(e) =>
                setSettings({ ...settings, contact_email: e.target.value })
              }
              className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-ash">Default Currency (Permanent INR Base)</label>
              <select
                value={settings.default_currency || "INR"}
                onChange={(e) =>
                  setSettings({ ...settings, default_currency: e.target.value })
                }
                className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              >
                {["INR", "USD", "GBP", "EUR", "CAD", "AUD", "AED", "SGD"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-ash">Database Engine</label>
              <div className="mt-1 border border-cream/10 bg-charcoal px-3 py-2 font-mono text-sage">
                {dbDialect.toUpperCase()}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={markNotificationsRead}
              className="font-mono text-[11px] text-ash hover:text-cream"
            >
              Mark All Notifications Read
            </button>
            <button
              type="submit"
              className="bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase text-charcoal hover:bg-cream"
            >
              Save Settings
            </button>
          </div>
        </form>

        <form
          onSubmit={changePassword}
          className="space-y-4 border border-cream/15 bg-charcoal-deep p-6 text-xs"
        >
          <h2 className="inline-flex items-center gap-2 font-mono uppercase tracking-wider text-earth-light">
            <KeyRound className="h-3.5 w-3.5" /> Admin Security ({adminEmail})
          </h2>
          <div>
            <label className="block text-ash">Current Password</label>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
            />
          </div>
          <div>
            <label className="block text-ash">New Password (min 8 chars)</label>
            <input
              required
              minLength={8}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
            />
          </div>
          <button
            type="submit"
            className="bg-earth px-5 py-2.5 font-mono text-xs font-semibold uppercase text-cream hover:bg-sage hover:text-charcoal"
          >
            Update Admin Password
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 border border-cream/15 bg-charcoal-deep p-6 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 font-mono uppercase tracking-wider text-sage">
              <Database className="h-3.5 w-3.5" /> Private Server Backups (14-Day Retention)
            </h2>
            <button
              type="button"
              onClick={createServerBackup}
              disabled={backingUp}
              className="border border-sage/60 bg-sage/15 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-sage hover:bg-sage hover:text-charcoal disabled:opacity-60"
            >
              {backingUp ? "Creating Backup..." : "Backup Now"}
            </button>
          </div>
          <p className="text-ash">
            Stored strictly outside public web directories (`data/backups/`, gitignored). Use{" "}
            <strong className="text-cream">Export JSON Database Backup</strong> above for off-site recovery archives.
          </p>
          {backups.length === 0 ? (
            <p className="border border-cream/10 bg-charcoal px-3 py-2 font-mono text-[11px] text-ash">
              No private server snapshots yet. Click &ldquo;Backup Now&rdquo; to generate the first snapshot.
            </p>
          ) : (
            <ul className="max-h-44 space-y-1.5 overflow-y-auto border border-cream/10 bg-charcoal p-3 font-mono text-[11px] text-cream/85">
              {backups.map((b) => (
                <li key={b} className="flex items-center justify-between gap-2">
                  <span className="truncate">{b}</span>
                  <span className="shrink-0 text-sage">Verified JSON</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4 border border-cream/15 bg-charcoal-deep p-6 text-xs">
          <h2 className="inline-flex items-center gap-2 font-mono uppercase tracking-wider text-earth-light">
            <Receipt className="h-3.5 w-3.5" /> Payment Orders &amp; Sandbox Audit Log
          </h2>
          {paymentOrders.length === 0 ? (
            <p className="border border-cream/10 bg-charcoal px-3 py-2 font-mono text-[11px] text-ash">
              No payment orders recorded yet. Checkout runs in Sandbox mode with INR accounting base.
            </p>
          ) : (
            <div className="max-h-52 space-y-2 overflow-y-auto">
              {paymentOrders.map((po) => (
                <div
                  key={po.order_code}
                  className="flex flex-wrap items-center justify-between gap-2 border border-cream/10 bg-charcoal px-3 py-2"
                >
                  <div>
                    <div className="font-mono font-semibold text-cream">{po.order_code}</div>
                    <div className="text-[11px] text-ash">
                      {po.package_name} · Base INR ₹{Number(po.base_amount_inr).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px]">
                    <div className="text-sage">
                      {po.gateway.toUpperCase()} ({po.gateway_mode})
                    </div>
                    <div
                      className={
                        po.status === "paid"
                          ? "text-sage"
                          : po.status === "failed"
                            ? "text-red-400"
                            : "text-ash"
                      }
                    >
                      {po.status.toUpperCase()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
