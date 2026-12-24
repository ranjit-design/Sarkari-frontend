import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banknote, Clock } from "lucide-react";
import { getProcedure } from "@/lib/server-api";
import { getProcedureImage } from "@/lib/place-images";
import type { Lang } from "@/types/api";
import { ProcedureWizard } from "@/components/checklist/ProcedureWizard";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/procedures/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const proc = await getProcedure(slug);
  if (!proc) return { title: "Procedure Not Found" };
  return {
    title: proc.title_en,
    description: proc.summary_en || `Checklist & fee breakdown for ${proc.title_en}`,
  };
}

async function ProcedureLoader({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang: Lang = rawLang === "ne" ? "ne" : "en";
  const procedure = await getProcedure(slug);
  if (!procedure) notFound();

  const serviceImage = getProcedureImage(procedure.category, procedure.slug);
  const baseFee = Number(procedure.base_gov_fee_npr);

  return (
    <div className="space-y-6">
      {/* Equal 50/50 Split filling the viewport height: Static Left Image Card + Scrollable Right Form */}
      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {/* LEFT SIDE: Static Service Image + Info Card filling viewport height */}
        <aside className="flex flex-col lg:h-[calc(100vh-12rem)] lg:min-h-[560px] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="relative w-full flex-1 min-h-[240px] bg-slate-100 border-b border-slate-200 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={serviceImage}
              alt={procedure.title_en}
              className="h-full w-full object-cover object-center"
            />
            <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#1d4382] shadow-xs">
              {procedure.category_display}
            </span>
            <span className="absolute bottom-3 right-3 rounded-lg bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white">
              {lang === "ne" ? "सन्दर्भ नमुना / कार्यालय" : "Reference Sample / Office"}
            </span>
          </div>

          <div className="p-6 shrink-0 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                {lang === "ne" && procedure.title_ne
                  ? procedure.title_ne
                  : procedure.title_en}
              </h1>

              {(procedure.summary_en || procedure.summary_ne) && (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {lang === "ne" && procedure.summary_ne
                    ? procedure.summary_ne
                    : procedure.summary_en}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <Banknote className="h-4 w-4" />
                {baseFee > 0
                  ? `NPR ${baseFee.toLocaleString("en-US")}`
                  : lang === "ne"
                    ? "निःशुल्क"
                    : "Free"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-bold text-[#1d4382]">
                <Clock className="h-4 w-4" />
                {procedure.estimated_days}{" "}
                {lang === "ne" ? "कार्य दिन" : "working day(s)"}
              </span>
            </div>
          </div>
        </aside>

        {/* RIGHT SIDE: Equal-Height Government Agency Form Wizard (scrolls internally when taller) */}
        <div className="flex flex-col lg:h-[calc(100vh-12rem)] lg:min-h-[560px]">
          <ProcedureWizard lang={lang} procedure={procedure} />
        </div>
      </div>
    </div>
  );
}

export default function ProcedureDetailPage({
  params,
}: PageProps<"/[lang]/procedures/[slug]">) {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading procedure wizard...
          </div>
        }
      >
        <ProcedureLoader params={params} />
      </Suspense>
    </div>
  );
}
