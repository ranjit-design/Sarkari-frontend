"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  MapPin,
  Search,
  Loader2,
  LayoutGrid,
} from "lucide-react";
import { endpoints } from "@/lib/api";
import { getOfficeTheme } from "@/lib/office-themes";
import type { Lang, OfficeType } from "@/types/api";

const OFFICE_TYPE_LABELS: Array<{ value: "" | OfficeType; label: string }> = [
  { value: "", label: "All Office Types" },
  { value: "CDO", label: "District Administration (CDO)" },
  { value: "MALPOT", label: "Land Revenue (Malpot)" },
  { value: "YATAYAT", label: "Transport (Yatayat)" },
  { value: "WARD", label: "Palika / Ward Office" },
  { value: "OCR", label: "Company Registrar (OCR)" },
  { value: "PASSPORT", label: "Dept. of Passports" },
  { value: "EDUCATION", label: "Ministry of Education (NOC)" },
  { value: "POLICE", label: "Nepal Police" },
  { value: "TAX", label: "Inland Revenue (Tax)" },
];

export function OfficesDirectory({ lang }: { lang: Lang }) {
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [districtId, setDistrictId] = useState<number | null>(null);
  const [officeType, setOfficeType] = useState<string>("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const summaryQ = useQuery({
    queryKey: ["locationSummary"],
    queryFn: endpoints.locationSummary,
  });

  const provincesQ = useQuery({
    queryKey: ["provinces"],
    queryFn: endpoints.provinces,
  });

  const districtsQ = useQuery({
    queryKey: ["districts", provinceId],
    queryFn: () => endpoints.districts(provinceId!),
    enabled: provinceId !== null,
  });

  const officesQ = useQuery({
    queryKey: ["officesDirectory", provinceId, districtId, officeType, search, page],
    queryFn: () =>
      endpoints.offices({
        province_id: provinceId ?? undefined,
        district_id: districtId ?? undefined,
        office_type: officeType || undefined,
        q: search.trim() || undefined,
        page,
      }),
    placeholderData: (prev) => prev,
  });

  const summary = summaryQ.data;
  const offices = officesQ.data?.results ?? [];
  const totalCount = officesQ.data?.count ?? 0;

  return (
    <div className="space-y-6">
      {/* Coverage Stats Panel (OCR Portal Style) */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: lang === "ne" ? "प्रदेश" : "Provinces", value: summary.provinces },
            { label: lang === "ne" ? "जिल्ला" : "Districts", value: summary.districts },
            { label: lang === "ne" ? "पालिका" : "Municipalities", value: summary.municipalities },
            { label: lang === "ne" ? "वडा" : "Wards", value: summary.wards.toLocaleString() },
            { label: lang === "ne" ? "कार्यालय" : "Gov Offices", value: summary.offices.toLocaleString() },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center shadow-2xs"
            >
              <div className="text-lg sm:text-xl font-bold text-[#1d4382]">
                {stat.value}
              </div>
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Window Panel */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#1d4382] px-4 py-2.5 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2">
          <Landmark className="h-4 w-4" />
          <span>
            {lang === "ne"
              ? "कार्यालय र झ्याल (फाँट) खोज्नुहोस्"
              : "Filter Government Offices by Province, District & Type"}
          </span>
        </div>

        <div className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={provinceId ?? ""}
            onChange={(e) => {
              setProvinceId(e.target.value ? Number(e.target.value) : null);
              setDistrictId(null);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1d4382] focus:outline-none"
          >
            <option value="">All 7 Provinces</option>
            {(provincesQ.data ?? []).map((p) => (
              <option key={p.id} value={p.id}>
                {lang === "ne" && p.name_ne ? p.name_ne : p.name_en}
              </option>
            ))}
          </select>

          <select
            value={districtId ?? ""}
            disabled={!provinceId}
            onChange={(e) => {
              setDistrictId(e.target.value ? Number(e.target.value) : null);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100 focus:border-[#1d4382] focus:outline-none"
          >
            <option value="">All Districts</option>
            {(districtsQ.data ?? []).map((d) => (
              <option key={d.id} value={d.id}>
                {lang === "ne" && d.name_ne ? d.name_ne : d.name_en}
              </option>
            ))}
          </select>

          <select
            value={officeType}
            onChange={(e) => {
              setOfficeType(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1d4382] focus:outline-none"
          >
            {OFFICE_TYPE_LABELS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search office or district..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#1d4382] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {officesQ.isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#1d4382]" />
          Loading government offices...
        </div>
      ) : offices.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No matching government offices found.
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong>{offices.length}</strong> of <strong>{totalCount}</strong> offices
            </span>
            <span>Page {page}</span>
          </div>

          <div className="w-full grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {offices.map((office, idx) => {
              const theme = getOfficeTheme(office.office_type, idx);
              const Icon = theme.Icon;
              return (
                <Link
                  key={office.id}
                  href={`/${lang}/offices/${office.id}`}
                  className={`group min-h-[240px] sm:aspect-square flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 ${theme.border} ${theme.gradient} p-5 sm:p-8 shadow-xs hover:shadow-lg transition-all`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${theme.badgeBg} ${theme.badgeText}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {office.office_type}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                      <LayoutGrid className="h-3.5 w-3.5" />
                      {office.phat_guide.length} Windows
                    </span>
                  </div>

                  {/* Big Centered Ward / Office Heading + Subheading Below */}
                  <div className="my-auto py-4 text-center space-y-3">
                    <h2 className={`text-2xl sm:text-3xl font-extrabold leading-snug ${theme.headingText}`}>
                      {lang === "ne" && office.name_ne ? office.name_ne : office.name_en}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-500 flex items-center justify-center gap-1.5">
                      <MapPin className="h-4 w-4 text-red-700 shrink-0" />
                      <span className="line-clamp-2">{office.address_en || "Nepal"}</span>
                    </p>
                  </div>

                  <div className={`pt-4 border-t border-slate-200/70 text-center text-sm font-semibold group-hover:underline ${theme.ctaText}`}>
                    {lang === "ne"
                      ? "झ्याल (फाँट) र लाइभ भीड हेर्नुहोस् →"
                      : "Open Counter Windows & Live Radar →"}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          {(officesQ.data?.previous || officesQ.data?.next) && (
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-4">
              <button
                type="button"
                disabled={!officesQ.data?.previous}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <span className="text-sm font-semibold text-slate-600">Page {page}</span>
              <button
                type="button"
                disabled={!officesQ.data?.next}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d4382] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163569] disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
