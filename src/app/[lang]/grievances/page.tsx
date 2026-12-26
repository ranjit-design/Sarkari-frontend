import type { Metadata } from "next";
import { MessageSquareWarning } from "lucide-react";
import type { Lang } from "@/types/api";
import { GrievancePortal } from "@/components/citizen/GrievancePortal";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "Citizen Grievance (Gunaso) Portal",
  description:
    "Register complaints about government office delays, bribery, or system outages and track your ticket transparently.",
};

export default async function GrievancesPage({ params }: PageProps<"/[lang]/grievances">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <MessageSquareWarning className="h-7 w-7 text-[#b91c1c]" />
          <span>
            {lang === "ne"
              ? "नागरिक गुनासो तथा उजुरी पोर्टल (Gunaso)"
              : "Citizen Grievance (Gunaso) Portal"}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "सरकारी कार्यालयमा भएको ढिलासुस्ती वा समस्याको टिकट नम्बरसहित उजुरी दर्ता र स्थिति जाँच।"
            : "Log service delays or office issues with a tracked ticket number and view transparency statistics."}
        </p>
      </div>
      <GrievancePortal lang={lang} />
      <VerifiedBadge lang={lang} />
    </div>
  );
}
