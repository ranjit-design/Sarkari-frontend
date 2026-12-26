import type { Metadata } from "next";
import { ArrowLeftRight } from "lucide-react";
import type { Lang } from "@/types/api";
import { DateConverterTool } from "@/components/citizen/DateConverterTool";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "Nepali B.S. to A.D. Date Converter & Age Calculator",
  description:
    "Convert Bikram Sambat (B.S.) dates to Gregorian (A.D.) and back with Devanagari numerals and exact age calculation.",
};

export default async function DateConverterPage({
  params,
}: PageProps<"/[lang]/date-converter">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <ArrowLeftRight className="h-7 w-7 text-[#104e9e]" />
          <span>
            {lang === "ne"
              ? "नेपाली मिति रूपान्तरण (वि.सं. ↔ ई.सं.)"
              : "Nepali B.S. ↔ A.D. Date Converter & Age Calculator"}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "नागरिकता, राहदानी र शैक्षिक फारमका लागि वि.सं. र ई.सं. मिति र उमेर गणना गर्नुहोस्।"
            : "Instant Bikram Sambat to Gregorian conversion and exact age calculation for citizenship & passport forms."}
        </p>
      </div>
      <DateConverterTool lang={lang} />
      <VerifiedBadge lang={lang} />
    </div>
  );
}
