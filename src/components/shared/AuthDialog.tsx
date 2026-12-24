"use client";

import { X } from "lucide-react";
import type { Lang } from "@/types/api";
import { AuthPortalView } from "./AuthPortalView";

export function AuthDialog({
  lang,
  open,
  onClose,
}: {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-3 top-3 z-20 rounded-full bg-white/90 p-1.5 text-slate-600 shadow-xs hover:bg-white hover:text-slate-900 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
        <AuthPortalView lang={lang} isModal onSuccess={onClose} />
      </div>
    </div>
  );
}
