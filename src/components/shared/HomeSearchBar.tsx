"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Lang } from "@/types/api";

const QUICK_CHIPS = [
  { label_en: "e-Passport", label_ne: "ई-राहदानी", slug: "e-passport-renewal" },
  { label_en: "Bluebook Transfer", label_ne: "ब्लुबुक नामसारी", slug: "bike-ownership-transfer" },
  { label_en: "Birth Registration", label_ne: "जन्म दर्ता", slug: "birth-registration" },
  { label_en: "National ID (NID)", label_ne: "राष्ट्रिय परिचयपत्र", slug: "national-id-nid" },
  { label_en: "Police Clearance", label_ne: "प्रहरी प्रतिवेदन", slug: "police-clearance-report" },
];

export function HomeSearchBar({
  lang,
  placeholder,
  buttonLabel,
}: {
  lang: Lang;
  placeholder: string;
  buttonLabel: string;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(
      q ? `/${lang}/procedures?q=${encodeURIComponent(q)}` : `/${lang}/procedures`,
    );
  };

  return (
    <div className="space-y-3.5">
      <form onSubmit={onSubmit} className="mx-auto flex max-w-2xl flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#1d4382] focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#1d4382] px-6 py-3 text-base font-semibold text-white hover:bg-[#163569] transition-colors shadow-xs cursor-pointer"
        >
          {buttonLabel}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {QUICK_CHIPS.map((chip) => (
          <Link
            key={chip.slug}
            href={`/${lang}/procedures/${chip.slug}`}
            className="rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:border-[#1d4382]/40 hover:text-[#1d4382] transition-colors shadow-2xs"
          >
            {lang === "ne" ? chip.label_ne : chip.label_en}
          </Link>
        ))}
      </div>
    </div>
  );
}
