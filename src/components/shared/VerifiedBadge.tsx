import { ShieldCheck, ExternalLink, AlertTriangle } from "lucide-react";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types/api";

export function VerifiedBadge({
  lang,
  lastVerifiedAt,
  officialPortalUrl,
  compact = false,
}: {
  lang: Lang;
  lastVerifiedAt?: string;
  officialPortalUrl?: string;
  compact?: boolean;
}) {
  const t = getDict(lang);
  const formattedDate = lastVerifiedAt
    ? new Date(lastVerifiedAt).toLocaleDateString(lang === "ne" ? "ne-NP" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div
      className={`rounded-xl border border-amber-200 bg-amber-50/80 text-slate-800 ${
        compact ? "px-3 py-2 text-xs" : "p-3.5 text-xs sm:text-sm"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-emerald-800">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          {formattedDate ? (
            <span>
              {t.verifiedLabel}: <strong>{formattedDate}</strong>
            </span>
          ) : (
            <span>{t.tagline}</span>
          )}
        </div>
        {officialPortalUrl && (
          <a
            href={officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
          >
            <span>{t.officialPortal} (.gov.np)</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      {!compact && (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-600">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
          <span>{t.disclaimer}</span>
        </p>
      )}
    </div>
  );
}
