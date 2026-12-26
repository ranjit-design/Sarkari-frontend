import type { Metadata } from "next";
import { BellRing } from "lucide-react";
import type { Lang } from "@/types/api";
import { PublicNoticesBoard } from "@/components/citizen/PublicNoticesBoard";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "Official Public Notices & Lok Sewa Bulletin",
  description:
    "Browse Lok Sewa vacancies, exam schedules, office notices, rule changes, and public holidays in Nepal.",
};

export default async function NoticesPage({ params }: PageProps<"/[lang]/notices">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <BellRing className="h-7 w-7 text-[#104e9e]" />
          <span>
            {lang === "ne"
              ? "आधिकारिक सूचना तथा लोक सेवा पाटी"
              : "Official Public Notices & Lok Sewa Bulletin"}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "लोक सेवा विज्ञापन, परीक्षा तालिका, राहदानी/राष्ट्रिय परिचयपत्र तथा कार्यालय सूचनाहरू।"
            : "Latest government vacancies, exam notices, policy updates, and official portal links."}
        </p>
      </div>
      <PublicNoticesBoard lang={lang} />
      <VerifiedBadge lang={lang} />
    </div>
  );
}
