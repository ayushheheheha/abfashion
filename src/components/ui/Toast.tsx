"use client";

import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ToastMessage } from "@/types/common";
import { useToast } from "@/context/ToastContext";

export function ToastItem({ toast }: { toast: ToastMessage }) {
  const { removeToast } = useToast();

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />,
    warning: <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-wine shrink-0" />,
    info: <Info className="w-5 h-5 text-charcoal-700 shrink-0" />,
  };

  const borders = {
    success: "border-l-4 border-l-emerald-600 bg-white",
    warning: "border-l-4 border-l-amber-600 bg-white",
    error: "border-l-4 border-l-wine bg-white",
    info: "border-l-4 border-l-charcoal bg-white",
  };

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 p-4 shadow-lg border border-beige/80 pointer-events-auto min-w-[300px] max-w-md animate-in slide-in-from-top-2 duration-200",
        borders[toast.type]
      )}
    >
      {icons[toast.type]}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-charcoal font-sans">{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-charcoal-500 font-sans mt-0.5 truncate">
            {toast.message}
          </p>
        )}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        aria-label="Dismiss notification"
        className="text-charcoal-400 hover:text-charcoal p-1 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 pointer-events-none max-w-sm w-full"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
