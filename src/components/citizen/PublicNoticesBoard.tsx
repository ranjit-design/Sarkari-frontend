"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BellRing,
  Calendar,
  ExternalLink,
  Landmark,
  Loader2,
  Pin,
  Search,
} from "lucide-react";
import { endpoints } from "@/lib/api";
import type { Lang, NoticeCategory } from "@/types/api";

const NOTICE_FILTERS: Array<{ value: "ALL" | NoticeCategory; en: string; ne: string }> = [
  { value: "ALL", en: "All Notices", ne: "सबै सूचनाहरू" },
  { value: "VACANCY", en: "Vacancy (Lok Sewa)", ne: "लोक सेवा / विज्ञापन" },
  { value: "EXAM", en: "Exams & Results", ne: "परीक्षा र नतिजा" },
  { value: "OFFICE_NOTICE", en: "Office Notices", ne: "कार्यालय सूचना" },
  { value: "POLICY_CHANGE", en: "Rule / Policy Changes", ne: "नियम परिवर्तन" },
  { value: "HOLIDAY", en: "Public Holidays", ne: "सार्वजनिक बिदा" },
];

const CATEGORY_STYLE: Record<NoticeCategory, string> = {
  VACANCY: "bg-emerald-50 text-emerald-800 border-emerald-200",
  EXAM: "bg-purple-50 text-purple-800 border-purple-200",
  OFFICE_NOTICE: "bg-blue-50 text-[#104e9e] border-blue-200",
  POLICY_CHANGE: "bg-amber-50 text-amber-800 border-amber-200",
  HOLIDAY: "bg-red-50 text-red-800 border-red-200",
};

export function PublicNoticesBoard({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const [category, setCategory] = useState<"ALL" | NoticeCategory>("ALL");
  const [search, setSearch] = useState("");

  const noticesQ = useQuery({
    queryKey: ["publicNotices", category, search],
    queryFn: () =>
      endpoints.publicNotices({
        category: category === "ALL" ? undefined : category,
        q: search.trim() || undefined,
      }),
  });

  const notices = noticesQ.data?.results ?? [];

  return (
    <div className="space-y-6">
      {/* Government Notice Filter Header */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#104e9e] px-6 py-3.5 text-white flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <BellRing className="h-4 w-4 text-amber-300" />
            {isNe ? "आधिकारिक सूचना तथा लोक सेवा पाटी" : "Official Public Notices & Lok Sewa Bulletin"}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
            {notices.length} Notice(s)
          </span>
        </div>

        <div className="p-4 sm:p-5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {NOTICE_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setCategory(f.value)}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  category === f.value
                    ? "bg-[#104e9e] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {isNe ? f.ne : f.en}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isNe ? "सूचना वा निकाय खोज्नुहोस्..." : "Search notice, Lok Sewa, NID..."}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/60 pl-9 pr-3 py-2 text-sm focus:border-[#104e9e] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Notices Feed */}
      {noticesQ.isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading official notices...
        </div>
      ) : notices.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          {isNe ? "कुनै मिल्दो सूचना भेटिएन।" : "No matching public notices found."}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs flex flex-col justify-between gap-4 border-t-4 border-t-[#104e9e]"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${
                      CATEGORY_STYLE[notice.category]
                    }`}
                  >
                    {notice.category_display}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    {notice.is_pinned && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {notice.published_bs}
                    </span>
                  </div>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-[#0f295c] leading-snug">
                  {isNe && notice.title_ne ? notice.title_ne : notice.title_en}
                </h2>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {isNe && notice.body_ne ? notice.body_ne : notice.body_en}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Landmark className="h-3.5 w-3.5 text-[#104e9e]" />
                  {notice.issuing_body}
                </span>
                <div className="flex items-center gap-3">
                  {notice.deadline_bs && (
                    <span className="rounded bg-red-50 border border-red-200 px-2 py-0.5 font-bold text-red-700">
                      Deadline: {notice.deadline_bs}
                    </span>
                  )}
                  {notice.source_url && (
                    <a
                      href={notice.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#104e9e] hover:underline"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
