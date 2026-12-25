"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Clock, Search } from "lucide-react";
import { endpoints } from "@/lib/api";
import { getProcedureImage } from "@/lib/place-images";
import type { Lang, ProcedureSummary } from "@/types/api";

export function ProcedureDirectory({
  lang,
  procedures: initialProcedures,
  initialQuery = "",
}: {
  lang: Lang;
  procedures: ProcedureSummary[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>("ALL");

  const fallbackQ = useQuery({
    queryKey: ["directoryProceduresFallback"],
    queryFn: () => endpoints.procedures(),
    enabled: initialProcedures.length === 0,
  });

  const procedures =
    initialProcedures.length > 0 ? initialProcedures : (fallbackQ.data?.results ?? []);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of procedures) {
      map.set(p.category, p.category_display);
    }
    return Array.from(map.entries());
  }, [procedures]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return procedures.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title_en.toLowerCase().includes(q) ||
        p.title_ne.toLowerCase().includes(q) ||
        p.summary_en.toLowerCase().includes(q) ||
        p.summary_ne.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.category_display.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [procedures, query, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "ne"
                ? "सेवा खोज्नुहोस् (जस्तै: राहदानी, ब्लुबुक, जग्गा)..."
                : "Filter procedures (e.g. passport, bluebook, land)..."
            }
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm focus:border-[#1d4382] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-[#1d4382] focus:outline-none"
        >
          <option value="ALL">
            {lang === "ne" ? "सबै श्रेणीहरू" : "All Categories"}
          </option>
          {categories.map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          {lang === "ne"
            ? "कुनै पनि मिल्दो सरकारी सेवा फेला परेन।"
            : "No matching procedures found."}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((proc) => {
            const feeNum = Number(proc.base_gov_fee_npr);
            const feeLabel =
              feeNum > 0
                ? `NPR ${feeNum.toLocaleString("en-US")}`
                : lang === "ne"
                  ? "निःशुल्क"
                  : "Free";

            return (
              <Link
                key={proc.id}
                href={`/${lang}/procedures/${proc.slug}`}
                className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-5 shadow-sm hover:border-[#1d4382] hover:shadow-lg transition-all"
              >
                {/* Related Service Template Background Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getProcedureImage(proc.category, proc.slug)}
                  alt={proc.title_en}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-900/55 to-slate-900/20"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0f295c] shadow-2xs">
                    {proc.category_display}
                  </span>
                </div>

                <div className="relative z-10 mt-12 space-y-1.5">
                  <h2 className="text-base font-bold text-white group-hover:text-amber-200 leading-snug drop-shadow-xs">
                    {lang === "ne" && proc.title_ne ? proc.title_ne : proc.title_en}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-100 line-clamp-2 drop-shadow-xs">
                    {lang === "ne" && proc.summary_ne ? proc.summary_ne : proc.summary_en}
                  </p>
                  <div className="pt-2.5 mt-2 border-t border-white/20 flex items-center justify-between text-xs font-semibold text-amber-200">
                    <span className="inline-flex items-center gap-1">
                      <Banknote className="h-3.5 w-3.5" />
                      {feeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {proc.estimated_days} {lang === "ne" ? "दिन" : "day(s)"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
