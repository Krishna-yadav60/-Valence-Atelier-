"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface FeedbackBannerProps {
  type: "success" | "error";
  message: string;
  onDismiss?: () => void;
}

export function FeedbackBanner({ type, message, onDismiss }: FeedbackBannerProps) {
  if (!message) return null;
  const isSuccess = type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live="polite"
      className={`flex items-start justify-between gap-3 border px-4 py-3 text-xs ${
        isSuccess
          ? "border-sage/50 bg-sage/10 text-cream"
          : "border-red-500/45 bg-red-950/35 text-red-200"
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
        )}
        <span className="leading-relaxed">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 p-0.5 text-ash hover:text-cream"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
