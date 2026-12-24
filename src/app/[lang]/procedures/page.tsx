import { Suspense } from "react";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getProcedures } from "@/lib/server-api";
import type { Lang } from "@/types/api";
import { ProcedureDirectory } from "@/components/checklist/ProcedureDirectory";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "All Government Procedures",
  description:
    "Browse ward-verified checklists and fee calculators for Nepali government services.",
};

async function DirectoryLoader({
  lang,
  searchParams,
}: {
  lang: Lang;
  searchParams: Promise<{ q?: string }>;
}) {
  const [procedures, sp] = await Promise.all([getProcedures(), searchParams]);
  return (
    <ProcedureDirectory
      lang={lang}
      procedures={procedures ?? []}
      initialQuery={sp.q ?? ""}
    />
  );
}

export default async function ProceduresPage({
  params,
  searchParams,
}: PageProps<"/[lang]/procedures">) {
  const { lang } = (await params) as { lang: Lang };
  const t = getDict(lang);

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.nav.procedures}</h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "आफ्नो जिल्ला र नगरपालिका अनुसार आवश्यक कागजात र शुल्क हेर्नुहोस्।"
            : "Select any procedure to customize requirements by District, Municipality, and Ward."}
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading procedures...
          </div>
        }
      >
        <DirectoryLoader lang={lang} searchParams={searchParams} />
      </Suspense>

      <VerifiedBadge lang={lang} />
    </div>
  );
}
