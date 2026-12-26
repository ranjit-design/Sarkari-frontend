"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Baby,
  Bike,
  BookOpen,
  Building2,
  FileText,
  GraduationCap,
  IdCard,
  Landmark,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { endpoints } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { getProcedureImage } from "@/lib/place-images";
import type { Lang, ProcedureCategory, ProcedureSummary } from "@/types/api";
import { SavedChecklistsStrip } from "@/components/checklist/SavedChecklistsStrip";

const QUICK_CHIPS = [
  { label_en: "e-Passport", label_ne: "ई-राहदानी", slug: "e-passport-renewal" },
  { label_en: "Bluebook Transfer", label_ne: "ब्लुबुक नामसारी", slug: "bike-ownership-transfer" },
  { label_en: "Birth Registration", label_ne: "जन्म दर्ता", slug: "birth-registration" },
  { label_en: "National ID (NID)", label_ne: "राष्ट्रिय परिचयपत्र", slug: "national-id-nid" },
  { label_en: "Police Clearance", label_ne: "प्रहरी प्रतिवेदन", slug: "police-clearance-report" },
];

function CategoryIcon({ category }: { category: ProcedureCategory }) {
  const map: Record<
    ProcedureCategory,
    { Icon: typeof BookOpen; bg: string; fg: string }
  > = {
    PASSPORT: { Icon: BookOpen, bg: "bg-indigo-50", fg: "text-indigo-700" },
    NID: { Icon: IdCard, bg: "bg-rose-50", fg: "text-rose-700" },
    TRANSPORT: { Icon: Bike, bg: "bg-sky-50", fg: "text-sky-700" },
    LAND: { Icon: Landmark, bg: "bg-emerald-50", fg: "text-emerald-700" },
    BUSINESS: { Icon: Building2, bg: "bg-slate-100", fg: "text-slate-700" },
    CIVIL_REGISTRATION: { Icon: Baby, bg: "bg-blue-50", fg: "text-blue-700" },
    EDUCATION: { Icon: GraduationCap, bg: "bg-violet-50", fg: "text-violet-700" },
    POLICE: { Icon: ShieldCheck, bg: "bg-amber-50", fg: "text-amber-700" },
    OTHER: { Icon: FileText, bg: "bg-slate-100", fg: "text-slate-700" },
  };
  const { Icon, bg, fg } = map[category] ?? map.OTHER;
  return (
    <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${bg} ${fg}`}>
      <Icon className="h-6 w-6" />
    </span>
  );
}

function formatFee(feeStr: string, lang: Lang) {
  const num = Number(feeStr);
  if (!num) return lang === "ne" ? "निःशुल्क" : "Free";
  return `NPR ${num.toLocaleString("en-US")}`;
}

export function LandingShowcase({
  lang,
  procedures: initialProcedures,
}: {
  lang: Lang;
  procedures: ProcedureSummary[];
}) {
  const t = getDict(lang);
  const [query, setQuery] = useState("");
  const [activeChipSlug, setActiveChipSlug] = useState<string | null>(null);

  const fallbackQ = useQuery({
    queryKey: ["landingProceduresFallback"],
    queryFn: () => endpoints.procedures(),
    enabled: initialProcedures.length === 0,
  });

  const procedures =
    initialProcedures.length > 0 ? initialProcedures : (fallbackQ.data?.results ?? []);

  const canSearch = query.trim().length > 0;

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSearch) return;
    const el = document.getElementById("popular-services");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const visibleProcedures = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = procedures;

    if (activeChipSlug) {
      list = list.filter((p) => p.slug === activeChipSlug);
    }

    if (q) {
      // Match across both English and Nepali fields regardless of active language mode
      list = list.filter(
        (p) =>
          p.title_en.toLowerCase().includes(q) ||
          p.title_ne.toLowerCase().includes(q) ||
          p.summary_en.toLowerCase().includes(q) ||
          p.summary_ne.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.category_display.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q),
      );
      return list;
    }

    return list.slice(0, 8);
  }, [procedures, activeChipSlug, query]);

  return (
    <>
      {/* Clean Nagarik-style Hero Card with Clearly Visible Nepal Government (Singha Durbar) Background */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-300/80 px-4 py-10 sm:px-12 sm:py-20 text-center shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nepal-gov-hero.webp"
          alt="Government of Nepal — Singha Durbar"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0f295c]/50 via-[#0f295c]/40 to-[#0f295c]/65"
        />
        <div className="relative z-10 mx-auto max-w-3xl space-y-6">
          <div className="space-y-2.5 sm:space-y-3">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
              {lang === "ne"
                ? t.home.heroTitle
                : "Navigate Nepal's Government Paperwork Easily"}
            </h1>
            <p className="text-sm sm:text-lg text-blue-50 font-medium drop-shadow-xs">
              {lang === "ne"
                ? t.home.heroSub
                : "Simple, step-by-step guides for official forms, checklists, and queues."}
            </p>
          </div>

          {/* Search Form + Quick Filter Chips */}
          <div className="space-y-3.5">
            <form
              onSubmit={onSearchSubmit}
              className="mx-auto flex max-w-2xl flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    lang === "ne"
                      ? t.home.searchPlaceholder
                      : "Search services (e.g., e-Passport, Bluebook, National ID, Namansari...)"
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#1d4382] focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <button
                type="submit"
                disabled={!canSearch}
                className="rounded-xl bg-[#1d4382] px-6 py-3 text-base font-semibold text-white hover:bg-[#163569] transition-colors shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#1d4382]"
              >
                {t.home.searchButton}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {activeChipSlug && (
                <button
                  type="button"
                  onClick={() => setActiveChipSlug(null)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-slate-900/80 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-slate-900 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{lang === "ne" ? "सबै" : "All"}</span>
                </button>
              )}
              {QUICK_CHIPS.map((chip) => {
                const isActive = activeChipSlug === chip.slug;
                return (
                  <button
                    key={chip.slug}
                    type="button"
                    onClick={() =>
                      setActiveChipSlug((prev) => (prev === chip.slug ? null : chip.slug))
                    }
                    className={`rounded-full border px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm font-medium transition-all shadow-2xs cursor-pointer ${isActive
                      ? "border-amber-300 bg-[#1d4382] text-white ring-2 ring-amber-300/80"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-[#1d4382]/40 hover:text-[#1d4382]"
                      }`}
                  >
                    {lang === "ne" ? chip.label_ne : chip.label_en}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Offline Saved Checklists Strip */}
      <SavedChecklistsStrip lang={lang} procedures={procedures} />

      {/* Government Portal Quick-Action List (inspired by nepalpassport.gov.np) */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-100 via-blue-130 to-blue-90 p-5 sm:p-7 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: `/${lang}/procedures/e-passport-renewal`,
              en: "How to apply or renew e-Passport?",
              ne: "साधारण राहदानी बनाउन के गर्ने?",
            },
            {
              href: `/${lang}/procedures`,
              en: "Required documents & official fees",
              ne: "कागजात र लाग्ने सरकारी दस्तुर",
            },
            {
              href: `/${lang}/offices`,
              en: "Where to submit? Offices & Windows",
              ne: "आवेदन कहाँ र कुन झ्यालमा दिने?",
            },
            {
              href: `/${lang}/troubleshooter`,
              en: "Portal Error Fixer & B.S. Calculator",
              ne: "पोर्टल समस्या समाधान र म्याद गणक",
            },
            {
              href: `/${lang}/nibedan`,
              en: "Auto-Generate Official Nepali Nibedan",
              ne: "आधिकारिक नेपाली निबेदन बनाउने तरिका",
            },
            {
              href: `/${lang}/audit`,
              en: "Pre-Visit Document Audit Check",
              ne: "कार्यालय जानुअघि कागजात जाँच",
            },
          ].map((item) => (
            <Link
              key={item.href + item.en}
              href={item.href}
              className="group flex items-center justify-between gap-3 rounded-lg bg-white px-5 py-4 text-[#104e9e] shadow-xs hover:bg-blue-50 transition-colors"
            >
              <span className="text-base sm:text-[17px] font-bold leading-snug">
                {lang === "ne" ? item.ne : item.en}
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-slate-700 group-hover:translate-x-1 transition-transform" />
            </Link>
          ))}
        </div>
      </section>

      {/* Priority Procedures (Filtered by search input or chip) */}
      <section id="popular-services" className="cv-auto space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.home.topProcedures}
            </h2>
            <p className="text-base text-slate-600 mt-0.5">
              {canSearch || activeChipSlug
                ? lang === "ne"
                  ? "खोज नतिजा — विस्तृत जानकारीको लागि सेवामा क्लिक गर्नुहोस्"
                  : "Filtered results — click a service card to open full guide & form"
                : lang === "ne"
                  ? "सबैभन्दा बढी खोजिने सरकारी सेवाहरू"
                  : "Most Popular Services"}
            </p>
          </div>
          <Link
            href={`/${lang}/procedures`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1d4382] hover:underline shrink-0"
          >
            <span>{lang === "ne" ? t.home.viewAll : "View all services"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {visibleProcedures.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            {lang === "ne"
              ? "सेवाहरू लोड गर्न सकिएन। Django ब्याकएन्ड चलिरहेको छ भनी जाँच गर्नुहोस्।"
              : "No matching procedures found. Ensure the Django backend is running on port 8000."}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProcedures.map((proc: ProcedureSummary) => (
              <Link
                key={proc.id}
                href={`/${lang}/procedures/${proc.slug}`}
                className="group relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-5 shadow-sm hover:border-[#1d4382] hover:shadow-lg transition-all"
              >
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
                  <CategoryIcon category={proc.category} />
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#0f295c] shadow-2xs">
                    {proc.category_display}
                  </span>
                </div>

                <div className="relative z-10 mt-10 space-y-2">
                  <h3 className="text-lg font-bold text-white group-hover:text-amber-200 leading-snug drop-shadow-xs">
                    {lang === "ne" && proc.title_ne ? proc.title_ne : proc.title_en}
                  </h3>
                  <p className="text-sm text-slate-100 line-clamp-2 drop-shadow-xs">
                    {lang === "ne" && proc.summary_ne ? proc.summary_ne : proc.summary_en}
                  </p>
                  <div className="pt-2.5 mt-2 border-t border-white/20 text-sm font-semibold text-amber-200">
                    {lang === "ne" ? "शुल्क" : "Fee"}: {formatFee(proc.base_gov_fee_npr, lang)} •{" "}
                    {proc.estimated_days} {lang === "ne" ? "दिन" : "Days"}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
