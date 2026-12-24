import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import type { Lang } from "@/types/api";
import { PortalTroubleshooter } from "@/components/troubleshooter/PortalTroubleshooter";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "Portal Error & Edge-Case Troubleshooter",
  description:
    "Step-by-step fixes for Nagarik App SIM mismatches, B.S./A.D. date discrepancies, e-Passport pre-enrollment blocks, and DoTM errors.",
};

export default async function TroubleshooterPage({
  params,
}: PageProps<"/[lang]/troubleshooter">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <Wrench className="h-6 w-6 text-[#1d4382]" />
          <span>
            {lang === "ne"
              ? "सरकारी पोर्टल र नागरिक एप समस्या समाधान"
              : '"Stuck on a Gov Portal?" Troubleshooter'}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "नागरिक एप, ई-राहदानी र यातायात पोर्टलमा आउने सामान्य त्रुटिहरूको समाधान।"
            : "Step-by-step official instructions to resolve portal blocks before visiting a government office."}
        </p>
      </div>

      <PortalTroubleshooter lang={lang} />

      <VerifiedBadge lang={lang} />
    </div>
  );
}
