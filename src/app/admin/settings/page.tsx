"use client";

import { useEffect, useState } from "react";
import { Download, KeyRound, Settings } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [dbDialect, setDbDialect] = useState("sqlite");
  const [adminEmail, setAdminEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings || {});
        setDbDialect(d.dbDialect || "sqlite");
        setAdminEmail(d.admin?.email || "");
      })
      .catch(() => {});
  }, []);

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
              <label className="block text-ash">Default Currency</label>
              <select
                value={settings.default_currency || "USD"}
                onChange={(e) =>
                  setSettings({ ...settings, default_currency: e.target.value })
                }
                className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              >
                {["USD", "GBP", "EUR", "CAD", "AUD", "AED", "SGD"].map((c) => (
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
    </div>
  );
}
