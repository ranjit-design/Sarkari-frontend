import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types/api";
import { AgentsMarketplace } from "@/components/marketplace/AgentsMarketplace";

export const metadata: Metadata = {
  title: "Verified Legal & CA Marketplace (Escrow-Protected)",
  description:
    "Hire background-checked lawyers, Chartered Accountants, and vetted runners at fixed prices with milestone escrow.",
};

export default async function AgentsPage({
  params,
}: PageProps<"/[lang]/agents">) {
  const { lang } = (await params) as { lang: Lang };
  const t = getDict(lang);

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.nav.agents}</h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "इजाजतप्राप्त वकिल, CA र प्रमाणित रनरहरू — सुरक्षित माइलस्टोन एस्क्रो सहित।"
            : "Fixed-fee packages via licensed lawyers, CAs, and vetted field runners — funds release only when milestones are delivered."}
        </p>
      </div>
      <AgentsMarketplace lang={lang} />
    </div>
  );
}
