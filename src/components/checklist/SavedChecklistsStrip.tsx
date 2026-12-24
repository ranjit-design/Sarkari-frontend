"use client";

import Link from "next/link";
import { CheckCircle2, Circle, WifiOff } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { Lang } from "@/types/api";

export function SavedChecklistsStrip({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const checklists = useAppStore((s) => s.checklists);
  const entries = Object.entries(checklists);

  const renderPills = (prefix: string) =>
    entries.map(([key, entry]) => {
      const total = entry.evaluation?.checklist_items.length ?? 0;
      const done = entry.checkedKeys.length;
      const isComplete = total > 0 && done >= total;
      return (
        <Link
          key={`${prefix}-${key}`}
          href={`/${lang}/procedures/${entry.slug}`}
          className="inline-flex min-w-[270px] sm:min-w-[310px] shrink-0 items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm shadow-2xs hover:border-[#1d4382]/60 hover:shadow-xs transition-all"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            {isComplete ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="h-4 w-4 text-slate-300 shrink-0" />
            )}
            <span className="font-semibold text-slate-800 truncate">
              {lang === "ne" && entry.title_ne ? entry.title_ne : entry.title_en}
            </span>
          </span>
          {total > 0 && (
            <span className="shrink-0 rounded-md bg-[#eff4ff] px-2 py-0.5 text-xs font-semibold text-[#1d4382]">
              {done}/{total} {lang === "ne" ? "पूरा" : isComplete ? "complete" : "steps"}
            </span>
          )}
        </Link>
      );
    });

  return (
    <section className="rounded-2xl border border-[#dbe6fe] bg-[#eef4ff]/90 p-5 sm:px-6 sm:py-5 overflow-hidden">
      <div className="flex items-center gap-2">
        <WifiOff className="h-4 w-4 text-[#1d4382]" />
        <h2 className="text-sm sm:text-base font-bold text-slate-800">{t.home.savedTitle}</h2>
      </div>
      {entries.length === 0 ? (
        <p className="mt-1.5 text-sm text-slate-600">{t.home.savedEmpty}</p>
      ) : (
        <div className="mt-3.5 relative w-full overflow-hidden">
          <div className="flex w-max items-center gap-4 animate-marquee-rtl hover:[animation-play-state:paused]">
            <div className="flex shrink-0 items-center gap-4">{renderPills("a")}</div>
            <div className="flex shrink-0 items-center gap-4" aria-hidden="true">
              {renderPills("b")}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
