"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeftRight, Calendar, Loader2 } from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import type { Lang } from "@/types/api";

function formatYmdInput(raw: string, prev: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  const isDeleting = raw.length < prev.length;

  if (digits.length < 4) return digits;
  if (digits.length === 4) return isDeleting ? digits : `${digits}-`;
  if (digits.length < 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  if (digits.length === 6) {
    return isDeleting
      ? `${digits.slice(0, 4)}-${digits.slice(4)}`
      : `${digits.slice(0, 4)}-${digits.slice(4)}-`;
  }
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
}

export function DateConverterTool({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const [direction, setDirection] = useState<"BS_TO_AD" | "AD_TO_BS">("BS_TO_AD");
  const [dateInput, setDateInput] = useState("2083-01-01");

  const todayQ = useQuery({
    queryKey: ["todayNepalDate"],
    queryFn: endpoints.todayDate,
  });

  const convertMut = useMutation({
    mutationFn: () => endpoints.convertDate(direction, dateInput),
  });

  return (
    <div className="space-y-6">
      {/* Live Today Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0f295c] via-[#104e9e] to-[#0f295c] p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar className="h-8 w-8 text-amber-300 shrink-0" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
              {isNe ? "आजको नेपाल मिति" : "Today's Official Date in Nepal"}
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-0.5">
              {todayQ.data
                ? isNe
                  ? `${todayQ.data.bs_long_ne} (${todayQ.data.weekday_ne})`
                  : `${todayQ.data.bs_long_en} (${todayQ.data.weekday_en})`
                : "Loading..."}
            </div>
          </div>
        </div>
        {todayQ.data && (
          <div className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold">
            A.D.: {todayQ.data.ad_long} ({todayQ.data.bs})
          </div>
        )}
      </div>

      {/* Converter Card */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#104e9e] px-6 py-4 text-white flex items-center gap-2.5">
          <ArrowLeftRight className="h-5 w-5 text-amber-300" />
          <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
            {isNe
              ? "वि.सं. ↔ ई.सं. मिति रूपान्तरण र उमेर गणक"
              : "Bikram Sambat (B.S.) ↔ Gregorian (A.D.) Converter & Age Calculator"}
          </h2>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                id: "BS_TO_AD" as const,
                en: "B.S. → A.D. (Nepali to English)",
                ne: "वि.सं. बाट ई.सं. (BS → AD)",
                sample: "2083-01-01",
              },
              {
                id: "AD_TO_BS" as const,
                en: "A.D. → B.S. (English to Nepali)",
                ne: "ई.सं. बाट वि.सं. (AD → BS)",
                sample: "2026-04-14",
              },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setDirection(mode.id);
                  setDateInput(mode.sample);
                  convertMut.reset();
                }}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors cursor-pointer ${
                  direction === mode.id
                    ? "border-[#104e9e] bg-[#eff4ff] text-[#104e9e]"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {isNe ? mode.ne : mode.en}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              convertMut.mutate();
            }}
            className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
          >
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                {direction === "BS_TO_AD"
                  ? isNe
                    ? "वि.सं. मिति (YYYY-MM-DD)"
                    : "Enter B.S. Date (YYYY-MM-DD)"
                  : isNe
                    ? "ई.सं. मिति (YYYY-MM-DD)"
                    : "Enter A.D. Date (YYYY-MM-DD)"}
              </label>
              <input
                required
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={dateInput}
                onChange={(e) => setDateInput((prev) => formatYmdInput(e.target.value, prev))}
                placeholder="YYYY-MM-DD (type 8 digits)"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-base font-semibold text-slate-900 focus:border-[#104e9e] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={convertMut.isPending}
              className="rounded-xl bg-[#104e9e] px-8 py-3 text-base font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
            >
              {convertMut.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin mx-auto" />
              ) : isNe ? (
                "रूपान्तरण गर्नुहोस्"
              ) : (
                "Convert Date"
              )}
            </button>
          </form>

          {convertMut.isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiErrorMessage(convertMut.error)}
            </div>
          )}

          {convertMut.data && (
            <div className="grid gap-4 sm:grid-cols-3 rounded-2xl border border-blue-200 bg-[#eff4ff] p-5">
              <div>
                <div className="text-xs font-bold uppercase text-slate-500">Nepali Date (B.S.)</div>
                <div className="text-lg font-extrabold text-[#0f295c] mt-1">
                  {convertMut.data.bs_long_ne}
                </div>
                <div className="text-xs text-slate-600">
                  {convertMut.data.bs_long_en} ({convertMut.data.bs})
                </div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-slate-500">English Date (A.D.)</div>
                <div className="text-lg font-extrabold text-[#0f295c] mt-1">
                  {convertMut.data.ad_long}
                </div>
                <div className="text-xs text-slate-600">
                  {convertMut.data.ad} • {convertMut.data.weekday_en} ({convertMut.data.weekday_ne})
                </div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-slate-500">
                  Age / Difference from Today
                </div>
                <div className="text-lg font-extrabold text-emerald-700 mt-1">
                  {convertMut.data.difference_from_today.years}y{" "}
                  {convertMut.data.difference_from_today.months}m{" "}
                  {convertMut.data.difference_from_today.days}d
                </div>
                <div className="text-xs text-slate-600">
                  {convertMut.data.difference_from_today.is_past ? "In the past" : "In the future"} (
                  {Math.abs(convertMut.data.days_from_today)} days)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
