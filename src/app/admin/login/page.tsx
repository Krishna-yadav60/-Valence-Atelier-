"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        setSuccess("Authentication successful. Opening console...");
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-spotlight flex min-h-screen items-center justify-center px-4 py-10 text-cream sm:px-6">
      <div className="w-full max-w-md border border-cream/15 bg-charcoal-deep p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 border-b border-cream/10 pb-5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              title="Return to Valence Atelier Home"
              className="flex h-10 w-10 items-center justify-center border border-sage/60 bg-charcoal font-display text-xs font-bold text-sage transition-colors hover:bg-sage hover:text-charcoal"
            >
              VA
            </Link>
            <div>
              <h1 className="font-display text-xl font-bold">Admin Operations</h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                Valence Atelier Lead Intelligence
              </p>
            </div>
          </div>
          <Lock className="h-4 w-4 text-earth-light" />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-ash">
              Admin Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Authorized email"
              autoComplete="email"
              className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-ash">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="border border-red-500/40 bg-red-950/40 px-3 py-2.5 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="border border-sage/50 bg-sage/10 px-3 py-2.5 text-xs text-sage"
            >
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sage py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Enter Operations Console"}
          </button>
        </form>

        <div className="mt-6 border-t border-cream/10 pt-4 text-xs text-ash">
          <p>
            Protected studio operations environment. Authorized access only.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block font-mono text-[11px] text-sage hover:underline"
          >
            ← Return to Public Studio
          </Link>
        </div>
      </div>
    </div>
  );
}
