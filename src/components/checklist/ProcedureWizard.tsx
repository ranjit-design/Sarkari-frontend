"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  HelpCircle,
  Landmark,
  Loader2,
  MapPin,
  WifiOff,
} from "lucide-react";
import { endpoints } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { checklistKey, useAppStore } from "@/lib/store";
import type { ChecklistEvaluationResponse, Lang, ProcedureDetail } from "@/types/api";
import { InteractiveChecklist } from "./InteractiveChecklist";
import { FeeBreakdownCard } from "./FeeBreakdownCard";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export function ProcedureWizard({
  lang,
  procedure,
}: {
  lang: Lang;
  procedure: ProcedureDetail;
}) {
  const t = getDict(lang);
  const token = useAppStore((s) => s.token);
  const checklists = useAppStore((s) => s.checklists);
  const upsertChecklist = useAppStore((s) => s.upsertChecklist);
  const toggleChecked = useAppStore((s) => s.toggleChecked);
  const mergeRemoteChecked = useAppStore((s) => s.mergeRemoteChecked);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [districtId, setDistrictId] = useState<number | null>(null);
  const [municipalityId, setMunicipalityId] = useState<number | null>(null);
  const [wardId, setWardId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [syncing, setSyncing] = useState(false);

  const canLeaveStep1 = provinceId !== null && districtId !== null;

  const goToStep = (target: 1 | 2 | 3) => {
    if (target > 1 && !canLeaveStep1) {
      setStepError(
        lang === "ne"
          ? "कृपया अर्को चरणमा जानुअघि प्रदेश र जिल्ला दुवै छान्नुहोस्।"
          : "Please select both Province and District before proceeding to the next step.",
      );
      return;
    }
    setStepError(null);
    setStep(target);
  };

  const storageKey = checklistKey(procedure.slug, municipalityId);
  const savedEntry = checklists[storageKey];

  const questionItems = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{ key: string; label: string; expected: unknown }> = [];
    for (const rule of procedure.conditional_rules) {
      for (const [k, expected] of Object.entries(rule.trigger_conditions)) {
        if (seen.has(k)) continue;
        seen.add(k);
        items.push({
          key: k,
          label:
            (lang === "ne" && rule.question_ne ? rule.question_ne : rule.question_en) ||
            rule.name,
          expected,
        });
      }
    }
    return items;
  }, [procedure.conditional_rules, lang]);

  const provincesQ = useQuery({
    queryKey: ["provinces"],
    queryFn: endpoints.provinces,
  });
  const districtsQ = useQuery({
    queryKey: ["districts", provinceId],
    queryFn: () => endpoints.districts(provinceId!),
    enabled: provinceId !== null,
  });
  const municipalitiesQ = useQuery({
    queryKey: ["municipalities", districtId],
    queryFn: () => endpoints.municipalities(districtId!),
    enabled: districtId !== null,
  });
  const wardsQ = useQuery({
    queryKey: ["wards", municipalityId],
    queryFn: () => endpoints.wards(municipalityId!),
    enabled: municipalityId !== null,
  });

  const evalQ = useQuery<ChecklistEvaluationResponse>({
    queryKey: ["evaluate", procedure.id, districtId, municipalityId, wardId, answers],
    queryFn: () =>
      endpoints.evaluateChecklist({
        procedure_id: procedure.id,
        district_id: districtId,
        municipality_id: municipalityId,
        ward_id: wardId,
        answers,
      }),
    placeholderData: (prev) => prev,
  });

  const activeEval = evalQ.data ?? savedEntry?.evaluation ?? null;

  useEffect(() => {
    if (!evalQ.data) return;
    upsertChecklist({
      slug: procedure.slug,
      title_en: procedure.title_en,
      title_ne: procedure.title_ne,
      provinceId,
      districtId,
      municipalityId,
      wardId,
      answers,
      checkedKeys: [],
      evaluation: evalQ.data,
    });
  }, [
    evalQ.data,
    procedure.slug,
    procedure.title_en,
    procedure.title_ne,
    provinceId,
    districtId,
    municipalityId,
    wardId,
    answers,
    upsertChecklist,
  ]);

  useEffect(() => {
    if (!token) return;
    endpoints
      .savedChecklists()
      .then((list) => {
        const match = list.find(
          (item) =>
            item.procedure_slug === procedure.slug &&
            (item.municipality ?? null) === municipalityId,
        );
        if (match && match.checked_keys.length > 0) {
          mergeRemoteChecked(storageKey, match.checked_keys);
        }
      })
      .catch(() => {});
  }, [token, procedure.slug, municipalityId, storageKey, mergeRemoteChecked]);

  const handleToggleItem = (itemKey: string) => {
    toggleChecked(storageKey, itemKey);
    if (!token) return;

    const current = useAppStore.getState().checklists[storageKey]?.checkedKeys ?? [];
    setSyncing(true);
    endpoints
      .saveChecklist({
        procedure_slug: procedure.slug,
        municipality: municipalityId,
        ward: wardId,
        answers,
        checked_keys: current,
      })
      .catch(() => {})
      .finally(() => setSyncing(false));
  };

  const wizardSteps = [
    { id: 1 as const, label: t.wizard.locationStep, Icon: MapPin },
    { id: 2 as const, label: t.wizard.questionsStep, Icon: HelpCircle },
    {
      id: 3 as const,
      label: lang === "ne" ? "३. चेकलिस्ट र शुल्क" : "3. Checklist & Fees",
      Icon: FileCheck2,
    },
  ];

  return (
    <div className="flex flex-col h-full min-h-0 space-y-3">
      {/* Official Government Agency Style Form Panel (same height as Left Card, internal scroll) */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {/* Navy Agency Form Header */}
        <div className="bg-[#1d4382] px-5 py-3.5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Landmark className="h-5 w-5 text-amber-300 shrink-0" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-100">
                {lang === "ne"
                  ? "आधिकारिक सेवा आवेदन तथा चेकलिस्ट फारम"
                  : "Official Service & Checklist Form"}
              </div>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold shrink-0">
            Step {step} / 3
          </span>
        </div>

        {/* Clickable Step Tabs (gated by required fields) */}
        <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
          {wizardSteps.map((ws) => {
            const active = step === ws.id;
            const done = step > ws.id;
            const locked = ws.id > 1 && !canLeaveStep1;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => goToStep(ws.id)}
                aria-disabled={locked}
                className={`flex items-center justify-center gap-1 px-1.5 sm:px-3 py-3 text-[11px] sm:text-sm font-semibold border-b-2 transition-colors ${
                  active
                    ? "border-[#1d4382] bg-white text-[#1d4382] cursor-pointer"
                    : done
                      ? "border-emerald-500 text-emerald-700 hover:bg-white/70 cursor-pointer"
                      : locked
                        ? "border-transparent text-slate-400 cursor-not-allowed opacity-70"
                        : "border-transparent text-slate-500 hover:text-slate-800 cursor-pointer"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <ws.Icon className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">{ws.label}</span>
              </button>
            );
          })}
        </div>

        {stepError && (
          <div className="bg-red-50 border-b border-red-200 px-5 py-2.5 text-xs sm:text-sm font-semibold text-red-700">
            {stepError}
          </div>
        )}

        {/* Step 1: Official Location Hierarchy Form */}
        {step === 1 && (
          <div className="p-6 flex-1 min-h-0 overflow-y-auto flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="rounded-lg border border-blue-100 bg-[#eff4ff]/70 px-4 py-2.5 text-xs sm:text-sm text-[#0f295c] font-medium">
                {lang === "ne"
                  ? "कृपया सेवा लिन चाहेको प्रदेश, जिल्ला, नगरपालिका र वडा छान्नुहोस्:"
                  : "Select your Province, District, Municipality, and Ward to load exact local requirements:"}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                    1.1 {t.wizard.province} <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={provinceId ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setProvinceId(val);
                      setDistrictId(null);
                      setMunicipalityId(null);
                      setWardId(null);
                      setStepError(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">{t.wizard.selectOption}</option>
                    {(provincesQ.data ?? []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {lang === "ne" && p.name_ne ? p.name_ne : p.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                    1.2 {t.wizard.district} <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={districtId ?? ""}
                    disabled={!provinceId}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setDistrictId(val);
                      setMunicipalityId(null);
                      setWardId(null);
                      if (val !== null) setStepError(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">{t.wizard.selectOption}</option>
                    {(districtsQ.data ?? []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {lang === "ne" && d.name_ne ? d.name_ne : d.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                    1.3 {t.wizard.municipality}
                  </label>
                  <select
                    value={municipalityId ?? ""}
                    disabled={!districtId}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setMunicipalityId(val);
                      setWardId(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">{t.wizard.selectOption}</option>
                    {(municipalitiesQ.data ?? []).map((m) => (
                      <option key={m.id} value={m.id}>
                        {lang === "ne" && m.name_ne ? m.name_ne : m.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                    1.4 {t.wizard.ward}
                  </label>
                  <select
                    value={wardId ?? ""}
                    disabled={!municipalityId}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setWardId(val);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">{t.wizard.selectOption}</option>
                    {(wardsQ.data ?? []).map((w) => (
                      <option key={w.id} value={w.id}>
                        Ward {w.ward_number} {w.name_en ? `(${w.name_en})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                <WifiOff className="h-3.5 w-3.5" />
                {t.wizard.savedNotice}
              </span>
              <button
                type="button"
                onClick={() => goToStep(questionItems.length > 0 ? 2 : 3)}
                className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors ${
                  canLeaveStep1
                    ? "bg-[#1d4382] hover:bg-[#163569] cursor-pointer"
                    : "bg-slate-400 hover:bg-slate-500 cursor-not-allowed"
                }`}
              >
                <span>{lang === "ne" ? "अर्को चरण" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Situational Questions */}
        {step === 2 && (
          <div className="p-6 flex-1 min-h-0 overflow-y-auto flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              {questionItems.length === 0 ? (
                <p className="text-sm text-slate-600">{t.wizard.noQuestions}</p>
              ) : (
                questionItems.map((q) => {
                  const checked = Boolean(answers[q.key]);
                  return (
                    <label
                      key={q.key}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 cursor-pointer hover:bg-slate-50"
                    >
                      <span className="text-sm sm:text-base font-medium text-slate-800">
                        {q.label}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [q.key]: e.target.checked }))
                        }
                        className="h-5 w-5 accent-[#1d4382]"
                      />
                    </label>
                  );
                })
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{lang === "ne" ? "पछाडि" : "Back"}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1d4382] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163569] cursor-pointer"
              >
                <span>
                  {lang === "ne" ? "चेकलिस्ट र शुल्क हेर्नुहोस्" : "View Checklist & Fees"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Summary & Edit Bar inside the Panel */}
        {step === 3 && (
          <div className="p-6 flex-1 min-h-0 overflow-y-auto flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {evalQ.isFetching && !activeEval ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#1d4382]" />
                  Evaluating ward rules &amp; fee breakdown...
                </div>
              ) : activeEval ? (
                <div className="space-y-4">
                  <InteractiveChecklist
                    lang={lang}
                    items={activeEval.checklist_items}
                    checkedKeys={savedEntry?.checkedKeys ?? []}
                    onToggle={handleToggleItem}
                  />
                  <FeeBreakdownCard
                    lang={lang}
                    evaluation={activeEval}
                    procedureId={procedure.id}
                  />
                </div>
              ) : null}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <button
                type="button"
                onClick={() => setStep(questionItems.length > 0 ? 2 : 1)}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1d4382] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  {lang === "ne"
                    ? "स्थान / प्रश्न परिवर्तन गर्नुहोस्"
                    : "Edit Location / Answers"}
                </span>
              </button>
              {syncing && (
                <span className="inline-flex items-center gap-1 text-blue-700">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  {t.wizard.syncing}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <VerifiedBadge
        lang={lang}
        lastVerifiedAt={activeEval?.last_verified_at ?? procedure.last_verified_at}
        officialPortalUrl={procedure.official_portal_url}
        compact
      />
    </div>
  );
}
