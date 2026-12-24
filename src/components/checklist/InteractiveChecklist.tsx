"use client";

import { useState } from "react";
import { CheckSquare, Square, Eye, X, FileCheck2 } from "lucide-react";
import { getDict } from "@/lib/i18n";
import type { ChecklistItem, Lang } from "@/types/api";

const COPY_BADGE: Record<ChecklistItem["copy_type"], string> = {
  ORIGINAL: "bg-red-50 text-red-700 border-red-200",
  NOTARIZED: "bg-amber-50 text-amber-800 border-amber-200",
  PHOTOCOPY: "bg-slate-100 text-slate-700 border-slate-200",
};

export function InteractiveChecklist({
  lang,
  items,
  checkedKeys,
  onToggle,
}: {
  lang: Lang;
  items: ChecklistItem[];
  checkedKeys: string[];
  onToggle: (itemKey: string) => void;
}) {
  const t = getDict(lang);
  const [sampleItem, setSampleItem] = useState<ChecklistItem | null>(null);

  const completedCount = items.filter((i) => checkedKeys.includes(i.key)).length;

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-red-700" />
            <span>{t.wizard.checklistTitle}</span>
          </h3>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {completedCount} / {items.length}
          </span>
        </div>

        <ul className="divide-y divide-slate-100">
          {items.map((item) => {
            const checked = checkedKeys.includes(item.key);
            const title = lang === "ne" && item.name_ne ? item.name_ne : item.name_en;
            const desc =
              lang === "ne" && item.description_ne
                ? item.description_ne
                : item.description_en;

            return (
              <li key={item.key} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggle(item.key)}
                    className="mt-0.5 text-slate-700 hover:text-red-700 cursor-pointer shrink-0"
                    aria-label={`Toggle ${title}`}
                  >
                    {checked ? (
                      <CheckSquare className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-400" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {title}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                          COPY_BADGE[item.copy_type]
                        }`}
                      >
                        {item.copy_type}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {item.is_mandatory ? t.wizard.mandatory : t.wizard.optional}
                      </span>
                      {item.source !== "BASE" && (
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                          {item.source}
                        </span>
                      )}
                    </div>
                    {desc && <p className="mt-1 text-xs text-slate-600">{desc}</p>}
                  </div>

                  {(item.sample_notes || item.sample_image_url) && (
                    <button
                      type="button"
                      onClick={() => setSampleItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t.wizard.viewSample}</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Sample Document Modal */}
      {sampleItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-w-lg w-full rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-bold text-slate-900">
                  {lang === "ne" && sampleItem.name_ne
                    ? sampleItem.name_ne
                    : sampleItem.name_en}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {sampleItem.copy_type} — {t.wizard.viewSample}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSampleItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {sampleItem.sample_image_url && (
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sampleItem.sample_image_url}
                  alt={sampleItem.name_en}
                  className="w-full max-h-72 object-contain"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="rotate-[-20deg] rounded bg-red-700/20 px-3 py-1 text-xs font-bold text-red-900/70">
                    Sarkari Sathi Sample Preview
                  </span>
                </div>
              </div>
            )}

            {sampleItem.sample_notes && (
              <p className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                {sampleItem.sample_notes}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
