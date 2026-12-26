"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Circle, WifiOff } from "lucide-react";
import { endpoints } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { checklistKey, useAppStore } from "@/lib/store";
import type { Lang, ProcedureSummary } from "@/types/api";

export function SavedChecklistsStrip({
  lang,
  procedures = [],
}: {
  lang: Lang;
  procedures?: ProcedureSummary[];
}) {
  const t = getDict(lang);
  const token = useAppStore((s) => s.token);
  const checklists = useAppStore((s) => s.checklists);

  const remoteQ = useQuery({
    queryKey: ["savedChecklistsRemote"],
    queryFn: endpoints.savedChecklists,
    enabled: Boolean(token),
  });

  // Merge local offline checklists + remote backend checklists + all catalog procedures
  const merged = new Map<
    string,
    { slug: string; title_en: string; title_ne: string; done: number; total: number }
  >();
  const seenSlugs = new Set<string>();

  for (const [key, entry] of Object.entries(checklists)) {
    seenSlugs.add(entry.slug);
    merged.set(key, {
      slug: entry.slug,
      title_en: entry.title_en,
      title_ne: entry.title_ne,
      done: entry.checkedKeys.length,
      total: entry.evaluation?.checklist_items.length ?? 0,
    });
  }

  for (const r of remoteQ.data ?? []) {
    const key = checklistKey(r.procedure_slug, r.municipality ?? null);
    seenSlugs.add(r.procedure_slug);
    if (!merged.has(key)) {
      const procMatch = procedures.find((p) => p.slug === r.procedure_slug);
      const pretty = r.procedure_slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      merged.set(key, {
        slug: r.procedure_slug,
        title_en: procMatch?.title_en ?? pretty,
        title_ne: procMatch?.title_ne ?? pretty,
        done: r.checked_keys.length,
        total: 0,
      });
    }
  }

  for (const p of procedures) {
    if (!seenSlugs.has(p.slug)) {
      merged.set(`catalog:${p.slug}`, {
        slug: p.slug,
        title_en: p.title_en,
        title_ne: p.title_ne,
        done: 0,
        total: 0,
      });
    }
  }

  const entries = Array.from(merged.entries());

  const renderPills = (prefix: string) =>
    entries.map(([key, entry]) => {
      const total = entry.total;
      const done = entry.done;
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
          {total > 0 ? (
            <span className="shrink-0 rounded-md bg-[#eff4ff] px-2 py-0.5 text-xs font-semibold text-[#1d4382]">
              {done}/{total} {lang === "ne" ? "पूरा" : isComplete ? "complete" : "steps"}
            </span>
          ) : done > 0 ? (
            <span className="shrink-0 rounded-md bg-[#eff4ff] px-2 py-0.5 text-xs font-semibold text-[#1d4382]">
              {done} {lang === "ne" ? "चेक" : "checked"}
            </span>
          ) : (
            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {lang === "ne" ? "उपलब्ध" : "Ready"}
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
