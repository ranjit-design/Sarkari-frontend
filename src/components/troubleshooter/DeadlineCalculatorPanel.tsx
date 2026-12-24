"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Calculator,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Stethoscope,
  AlertTriangle,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import type { Lang, PortalIssueDTO } from "@/types/api";

export function DeadlineCalculatorPanel({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const [calcType, setCalcType] = useState<
    "civil_registration" | "bluebook_renewal" | "document_validity"
  >("civil_registration");

  // Civil registration fields
  const [eventType, setEventType] = useState("BIRTH");
  const [eventDateBs, setEventDateBs] = useState("2082-11-01");

  // Bluebook fields
  const [vehicleType, setVehicleType] = useState("TWO_WHEELER");
  const [engineCc, setEngineCc] = useState("150");
  const [lastExpiryBs, setLastExpiryBs] = useState("2082-06-01");

  // Document validity fields
  const [docType, setDocType] = useState("WARD_SIFARIS");
  const [issuedDateBs, setIssuedDateBs] = useState("2083-08-01");

  const calcMut = useMutation({
    mutationFn: () => {
      if (calcType === "civil_registration") {
        return endpoints.calculateDeadline({
          calculator: "civil_registration",
          event_type: eventType,
          event_date_bs: eventDateBs,
        });
      }
      if (calcType === "bluebook_renewal") {
        return endpoints.calculateDeadline({
          calculator: "bluebook_renewal",
          vehicle_type: vehicleType,
          engine_cc: Number(engineCc) || 150,
          last_expiry_bs: lastExpiryBs,
        });
      }
      return endpoints.calculateDeadline({
        calculator: "document_validity",
        doc_type: docType,
        issued_date_bs: issuedDateBs,
      });
    },
  });

  // Live Backend Portal Diagnostics
  const issuesQ = useQuery({
    queryKey: ["backendPortalIssues"],
    queryFn: () => endpoints.portalIssues(),
  });
  const [selectedBackendIssue, setSelectedBackendIssue] = useState<PortalIssueDTO | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean | string>>({});

  const diagnoseMut = useMutation({
    mutationFn: (issue: PortalIssueDTO) => endpoints.diagnosePortalIssue(issue.slug, answers),
  });

  const activeBackendIssue = selectedBackendIssue ?? issuesQ.data?.results?.[0] ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Left 6 cols: B.S. / A.D. Deadline, Penalty & Validity Calculator */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#0f295c] px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="text-sm sm:text-base font-bold">
                {isNe
                  ? "वि.सं. / ई.सं. म्याद र जरिवाना गणक"
                  : "B.S. / A.D. Deadline & Penalty Calculator"}
              </h2>
              <p className="text-[11px] text-blue-200">
                {isNe
                  ? "३५-दिने पञ्जिकरण, ब्लुबुक कर तथा सिफारिस म्याद जाँच"
                  : "35-day civil registration, bluebook tax/penalty & document validity"}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "civil_registration" as const, en: "Civil Reg (35d)", ne: "पञ्जिकरण (३५ दिन)" },
              { id: "bluebook_renewal" as const, en: "Bluebook Tax", ne: "ब्लुबुक कर" },
              { id: "document_validity" as const, en: "Doc Validity", ne: "कागजात म्याद" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCalcType(tab.id);
                  calcMut.reset();
                }}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  calcType === tab.id
                    ? "border-[#1d4382] bg-[#eff4ff] text-[#1d4382]"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {isNe ? tab.ne : tab.en}
              </button>
            ))}
          </div>

          {calcType === "civil_registration" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "घटनाको प्रकार" : "Event Type"}
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="BIRTH">Birth (जन्म दर्ता)</option>
                  <option value="MARRIAGE">Marriage (विवाह दर्ता)</option>
                  <option value="DEATH">Death (मृत्यु दर्ता)</option>
                  <option value="MIGRATION">Migration (बसाइँसराइ)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "घटना मिति (वि.सं. YYYY-MM-DD)" : "Event Date (B.S. YYYY-MM-DD)"}
                </label>
                <input
                  value={eventDateBs}
                  onChange={(e) => setEventDateBs(e.target.value)}
                  placeholder="2082-11-01"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {calcType === "bluebook_renewal" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "सवारी प्रकार" : "Vehicle Type"}
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="TWO_WHEELER">2-Wheeler</option>
                  <option value="FOUR_WHEELER">4-Wheeler</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "इन्जिन CC" : "Engine CC"}
                </label>
                <input
                  type="number"
                  value={engineCc}
                  onChange={(e) => setEngineCc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "म्याद सकिएको (वि.सं.)" : "Last Expiry (B.S.)"}
                </label>
                <input
                  value={lastExpiryBs}
                  onChange={(e) => setLastExpiryBs(e.target.value)}
                  placeholder="2082-06-01"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {calcType === "document_validity" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "कागजातको प्रकार" : "Document Type"}
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  <option value="WARD_SIFARIS">Ward Sifaris (35 days)</option>
                  <option value="POLICE_REPORT">Police Clearance (180 days)</option>
                  <option value="BANK_STATEMENT">Bank Statement (90 days)</option>
                  <option value="TAX_CLEARANCE">Tax Clearance (365 days)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "जारी मिति (वि.सं. YYYY-MM-DD)" : "Issued Date (B.S. YYYY-MM-DD)"}
                </label>
                <input
                  value={issuedDateBs}
                  onChange={(e) => setIssuedDateBs(e.target.value)}
                  placeholder="2083-08-01"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => calcMut.mutate()}
            disabled={calcMut.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4382] px-5 py-3 text-sm font-bold text-white hover:bg-[#163569] disabled:opacity-60 cursor-pointer"
          >
            {calcMut.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CalendarClock className="h-4 w-4" />
            )}
            <span>{isNe ? "म्याद र शुल्क गणना गर्नुहोस्" : "Calculate Deadline & Fee"}</span>
          </button>

          {calcMut.isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {apiErrorMessage(calcMut.error)}
            </div>
          )}

          {calcMut.data && (
            <div className="rounded-xl border border-blue-200 bg-[#eff4ff] p-4 space-y-2 text-xs text-slate-800">
              <div className="font-bold text-[#0f295c] text-sm">
                {isNe ? "गणना नतिजा (Official Estimate)" : "Calculation Result"}
              </div>
              {calcMut.data.calculator === "civil_registration" && (
                <>
                  <div>
                    Days elapsed: <strong>{String(calcMut.data.days_elapsed)}</strong> • Free
                    deadline (B.S.): <strong>{String(calcMut.data.free_deadline_bs)}</strong>
                  </div>
                  <div>
                    Estimated late fee: <strong>NPR {String(calcMut.data.late_fee_npr)}</strong>
                  </div>
                  <p className="text-slate-700 pt-1">
                    {isNe ? String(calcMut.data.guidance_ne) : String(calcMut.data.guidance_en)}
                  </p>
                </>
              )}
              {calcMut.data.calculator === "bluebook_renewal" && (
                <>
                  <div>
                    Annual Tax: <strong>NPR {String(calcMut.data.annual_tax_npr)}</strong> •
                    Penalty ({String(calcMut.data.penalty_rate_percent)}%):{" "}
                    <strong>NPR {String(calcMut.data.penalty_npr)}</strong>
                  </div>
                  <div>
                    Grace Deadline (B.S.): <strong>{String(calcMut.data.grace_deadline_bs)}</strong>{" "}
                    • Total Payable: <strong>NPR {String(calcMut.data.total_payable_npr)}</strong>
                  </div>
                </>
              )}
              {calcMut.data.calculator === "document_validity" && (
                <>
                  <div className="flex items-center gap-1.5 font-bold">
                    {calcMut.data.is_valid ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-red-700" />
                    )}
                    <span>
                      Expires (B.S.): {String(calcMut.data.expires_on_bs)} (
                      {String(calcMut.data.expires_on_ad)})
                    </span>
                  </div>
                  <p>{String(calcMut.data.advice_en)}</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right 6 cols: Interactive Symptom-to-Fix Rule Engine */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#1d4382] px-6 py-4 text-white flex items-center gap-2.5">
          <Stethoscope className="h-5 w-5 text-amber-300" />
          <div>
            <h2 className="text-sm sm:text-base font-bold">
              {isNe ? "अन्तर्क्रियात्मक पोर्टल समस्या निदान" : "Interactive Symptom-to-Fix Engine"}
            </h2>
            <p className="text-[11px] text-blue-200">
              {isNe
                ? "लक्षण छान्नुहोस् र २ प्रश्नको उत्तर दिनुहोस्"
                : "Select a portal symptom, answer quick checks, get ranked fixes"}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {issuesQ.isLoading ? (
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading diagnostic rules...
            </div>
          ) : !activeBackendIssue ? (
            <div className="text-xs text-slate-500">No diagnostic rules seeded yet.</div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {isNe ? "समस्या छान्नुहोस्" : "Select Portal Symptom"}
                </label>
                <select
                  value={activeBackendIssue.slug}
                  onChange={(e) => {
                    const found =
                      issuesQ.data?.results.find((i) => i.slug === e.target.value) ?? null;
                    setSelectedBackendIssue(found);
                    setAnswers({});
                    diagnoseMut.reset();
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  {issuesQ.data?.results.map((issue) => (
                    <option key={issue.slug} value={issue.slug}>
                      [{issue.portal}] {isNe && issue.symptom_ne ? issue.symptom_ne : issue.symptom_en}
                    </option>
                  ))}
                </select>
              </div>

              {activeBackendIssue.diagnostic_questions.length > 0 && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  {activeBackendIssue.diagnostic_questions.map((q) => (
                    <div key={q.key} className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-800">{q.question_en}</div>
                      <div className="flex gap-2">
                        {q.options.map((opt) => (
                          <button
                            key={String(opt)}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.key]: opt }))}
                            className={`rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer ${
                              answers[q.key] === opt
                                ? "border-[#1d4382] bg-[#1d4382] text-white"
                                : "border-slate-300 bg-white text-slate-700"
                            }`}
                          >
                            {opt === true ? "Yes" : opt === false ? "No" : String(opt)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => diagnoseMut.mutate(activeBackendIssue)}
                disabled={diagnoseMut.isPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#b91c1c] px-5 py-3 text-sm font-bold text-white hover:bg-[#991b1b] cursor-pointer"
              >
                {diagnoseMut.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Stethoscope className="h-4 w-4" />
                )}
                <span>{isNe ? "समाधान पत्ता लगाउनुहोस्" : "Run Diagnostic Tree"}</span>
              </button>

              {diagnoseMut.data?.most_likely_resolution && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Most Likely Cause
                    </span>
                    <span className="rounded-md bg-white border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-[#0f295c]">
                      Channel: {diagnoseMut.data.most_likely_resolution.fix_channel}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {isNe && diagnoseMut.data.most_likely_resolution.cause_ne
                      ? diagnoseMut.data.most_likely_resolution.cause_ne
                      : diagnoseMut.data.most_likely_resolution.cause_en}
                  </p>
                  <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                    {diagnoseMut.data.most_likely_resolution.action_steps_en.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                  {diagnoseMut.data.most_likely_resolution.required_documents.length > 0 && (
                    <div className="text-[11px] text-slate-700 pt-1">
                      <strong>Required:</strong>{" "}
                      {diagnoseMut.data.most_likely_resolution.required_documents.join(" • ")}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
