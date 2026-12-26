import type { Metadata } from "next";
import { Banknote } from "lucide-react";
import type { Lang } from "@/types/api";
import { IncomeTaxCalculator } from "@/components/citizen/IncomeTaxCalculator";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "Nepal Income Tax & Monthly TDS Calculator (FY 2082/83)",
  description:
    "Calculate Nepal individual or couple income tax, SSF/CIT/PF deductions, female rebate, and monthly salary TDS.",
};

export default async function TaxCalculatorPage({
  params,
}: PageProps<"/[lang]/tax-calculator">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <Banknote className="h-7 w-7 text-[#104e9e]" />
          <span>
            {lang === "ne"
              ? "नेपाल आयकर तथा मासिक TDS गणक (आ.व. २०८२/८३)"
              : "Nepal Income Tax & Monthly TDS Estimator (FY 2082/83)"}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "एकल/दम्पती कर स्ल्याब, SSF/CIT कटौती, बीमा र मासिक तलब TDS तुरुन्तै गणना गर्नुहोस्।"
            : "Estimate your annual income tax, SSF/CIT/insurance deductions, female rebate, and monthly salary TDS."}
        </p>
      </div>
      <IncomeTaxCalculator lang={lang} />
      <VerifiedBadge lang={lang} />
    </div>
  );
}
