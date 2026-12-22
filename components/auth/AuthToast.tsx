"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";
export type ToastMessage = { type: ToastType; message: string } | null;

const STYLES: Record<ToastType, { box: string; icon: string }> = {
  success: { box: "border-[#B7D8C4] bg-[#F1F8F4]", icon: "text-[#206B41]" },
  error: { box: "border-[#F3BFC0] bg-[#FFF1F1]", icon: "text-[#BA1A1A]" },
  warning: { box: "border-[#E8D4B0] bg-[#FFF7EA]", icon: "text-[#785928]" },
  info: { box: "border-[#EAE2D8] bg-[#FAF7F2]", icon: "text-[#9D4E5A]" },
};

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: TriangleAlert,
  info: Info,
} as const;

/** Accessible toast for the auth pages (auto-dismisses; never uses alert()). */
export default function AuthToast({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 7000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const style = STYLES[toast.type];
  const Icon = ICONS[toast.type];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4">
      <div
        role={toast.type === "error" ? "alert" : "status"}
        aria-live="polite"
        className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-[12px] border px-4 py-3 shadow-lg ${style.box}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.icon}`} aria-hidden="true" />
        <p className="flex-1 font-body text-sm leading-5 text-[#231F1E]">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-full p-0.5 text-[#6E6561] transition-colors hover:text-[#231F1E]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
