import { Suspense } from "react";
import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { getProcedures } from "@/lib/server-api";
import type { Lang } from "@/types/api";
import { AuditWorkbench } from "@/components/reviews/AuditWorkbench";

export const metadata: Metadata = {
  title: "Pre-Visit Human Document Audit",
  description:
    "Upload watermarked citizenship, bluebook, or certificate photos for pre-visit human verification.",
};

async function AuditLoader({
  lang,
  searchParams,
}: {
  lang: Lang;
  searchParams: Promise<{ procedure?: string }>;
}) {
  const [procedures, sp] = await Promise.all([getProcedures(), searchParams]);
  const initialProcedureId = sp.procedure ? Number(sp.procedure) : undefined;
  return (
    <AuditWorkbench
      lang={lang}
      procedures={procedures ?? []}
      initialProcedureId={initialProcedureId}
    />
  );
}

export default async function AuditPage({
  params,
  searchParams,
}: PageProps<"/[lang]/audit">) {
  const { lang } = (await params) as { lang: Lang };
  const t = getDict(lang);

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.nav.audit}</h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "कार्यालय जानुअघि नै कागजातको मिति, छाप र हिज्जे जाँच गराउनुहोस्।"
            : "Catch faded stamps, date mismatches, or missing ward signatures before traveling."}
        </p>
      </div>
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading audit workbench...
          </div>
        }
      >
        <AuditLoader lang={lang} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
