import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import type { Lang } from "@/types/api";
import { OfficialDashboard } from "@/components/official/OfficialDashboard";

export const metadata: Metadata = {
  title: "Official Operations Dashboard",
  description:
    "Staff-only government portal console for updating procedure fees/rules on time, publishing notices, and resolving grievances.",
};

export default async function OfficialDashboardPage({
  params,
}: PageProps<"/[lang]/official-dashboard">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <ShieldCheck className="h-7 w-7 text-[#104e9e]" />
          <span>
            {lang === "ne"
              ? "आधिकारिक कर्मचारी सञ्चालन ड्यासबोर्ड"
              : "Official Staff Operations Dashboard"}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "सेवा शुल्क र नियमहरू समयमै अद्यावधिक गर्नुहोस्, सूचना प्रकाशित गर्नुहोस्, र गुनासो समाधान गर्नुहोस्।"
            : "Update procedure fees and timelines on time, publish public notices, and respond to citizen grievances."}
        </p>
      </div>
      <OfficialDashboard lang={lang} />
    </div>
  );
}
