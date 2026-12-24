import { Suspense } from "react";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getOffices } from "@/lib/server-api";
import type { Lang } from "@/types/api";
import { CrowdRadarFeed } from "@/components/offices/CrowdRadarFeed";

export const metadata: Metadata = {
  title: "Office Map & Live Crowd Radar",
  description:
    "OpenStreetMap pins, counter (phat) walkthroughs, Friday half-day hours, and live queue check-ins for Nepal government offices.",
};

async function OfficeLoader({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const [{ lang: rawLang, id }, allOffices] = await Promise.all([
    params,
    getOffices(),
  ]);
  const lang: Lang = rawLang === "ne" ? "ne" : "en";
  const t = getDict(lang);
  const officeId = Number(id) || 1;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.offices.title}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === "ne"
            ? "कार्यालय जानुअघि सर्भर, टोकन र भीडको ताजा अवस्था हेर्नुहोस्।"
            : "Check real-time server status, counter numbers (phat), and queue alerts before traveling."}
        </p>
      </div>
      <CrowdRadarFeed lang={lang} officeId={officeId} allOffices={allOffices ?? []} />
    </>
  );
}

export default function OfficeDetailPage({
  params,
}: PageProps<"/[lang]/offices/[id]">) {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading office radar...
          </div>
        }
      >
        <OfficeLoader params={params} />
      </Suspense>
    </div>
  );
}
