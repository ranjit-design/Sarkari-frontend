import Link from "next/link";
import { Banknote, Clock, ShieldCheck } from "lucide-react";
import { getDict } from "@/lib/i18n";
import type { ChecklistEvaluationResponse, Lang } from "@/types/api";

export function FeeBreakdownCard({
  lang,
  evaluation,
  procedureId,
}: {
  lang: Lang;
  evaluation: ChecklistEvaluationResponse;
  procedureId: number;
}) {
  const t = getDict(lang);
  const gov = evaluation.fees.official_government_fee;
  const opt = evaluation.fees.optional_platform_service_fee;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Banknote className="h-5 w-5 text-emerald-600" />
          <span>{t.wizard.feeTitle}</span>
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          <Clock className="h-3.5 w-3.5" />
          {evaluation.estimated_days} {t.wizard.days}
        </span>
      </div>

      {/* Official Government Revenue */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2 text-sm">
        <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
          {t.wizard.officialGovFee}
        </div>
        <div className="flex justify-between text-slate-700">
          <span>{t.wizard.baseFee}</span>
          <span className="font-medium">NPR {gov.base_fee_npr}</span>
        </div>
        <div className="flex justify-between text-slate-700">
          <span>{t.wizard.locationAdj}</span>
          <span className="font-medium">NPR {gov.location_adjustment_npr}</span>
        </div>
        <div className="flex justify-between text-slate-700">
          <span>{t.wizard.conditionalPenalty}</span>
          <span className="font-medium">NPR {gov.conditional_penalty_npr}</span>
        </div>
        <div className="pt-2 border-t border-emerald-200 flex justify-between font-bold text-emerald-900">
          <span>{t.wizard.totalGovFee}</span>
          <span>NPR {gov.total_official_gov_fee_npr}</span>
        </div>
      </div>

      {/* Optional Platform Service Fee */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#1d4382]" />
            {t.wizard.optionalServiceFee}
          </span>
          <span className="font-bold text-slate-900">
            NPR {opt.document_audit_service_fee_npr}
          </span>
        </div>
        <p className="text-xs text-slate-600">
          {lang === "ne"
            ? "यो सेवा पूर्णतया ऐच्छिक हो। सरकारी राजस्वमा कुनै लुकेको शुल्क छैन।"
            : "100% optional. Zero hidden markup on official government revenue."}
        </p>
        <Link
          href={`/${lang}/audit?procedure=${procedureId}`}
          className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-[#1d4382] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163569] transition-colors"
        >
          {t.wizard.bookAudit}
        </Link>
      </div>
    </div>
  );
}
