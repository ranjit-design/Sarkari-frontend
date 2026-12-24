"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Keyboard,
  Landmark,
  Printer,
  Save,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { toDevanagari } from "@/lib/nepali-transliterate";
import { useAppStore } from "@/lib/store";
import type { Lang } from "@/types/api";

const nibedanSchema = z.object({
  templateType: z.enum(["WADA_SIFARIS", "NAME_CORRECTION", "RELATIONSHIP"]),
  recipientOffice: z.string().min(2),
  fullNameNe: z.string().min(2),
  fullNameEn: z.string().min(2),
  citizenshipNo: z.string().min(3),
  issueDistrict: z.string().min(2),
  address: z.string().min(2),
  fatherName: z.string().min(2),
  subject: z.string().min(3),
  details: z.string().min(5),
  dateBs: z.string().min(4),
});

type NibedanValues = z.infer<typeof nibedanSchema>;

const TEMPLATES: Record<
  NibedanValues["templateType"],
  { label: string; desc: string; recipient: string; subject: string; bodyPrefix: string }
> = {
  WADA_SIFARIS: {
    label: "वडा सिफारिस निबेदन (Ward Recommendation)",
    desc: "For permanent residence, passport, or official ward recommendation letters.",
    recipient: "श्री वडा अध्यक्ष ज्यू,\nवडा नं. १० कार्यालय, काठमाडौं महानगरपालिका",
    subject: "सिफारिस पाऊँ बारे ।",
    bodyPrefix:
      "उपरोक्त विषयमा म निबेदकको देहाय बमोजिमको विवरण प्रमाणित गरी आवश्यक सिफारिस पत्र उपलब्ध गराई दिनुहुन विनम्र अनुरोध गर्दछु।",
  },
  NAME_CORRECTION: {
    label: "हिज्जे/नाम संशोधन (Spelling Alignment / Samsodhan)",
    desc: "For fixing minor English/Nepali spelling or date mismatches across documents.",
    recipient: "श्री प्रमुख जिल्ला अधिकारी ज्यू,\nजिल्ला प्रशासन कार्यालय",
    subject: "नाम थर / जन्म मिति संशोधन गरिपाऊँ बारे ।",
    bodyPrefix:
      "उपरोक्त विषयमा मेरो नागरिकता तथा शैक्षिक प्रमाणपत्रमा रहेको अक्षर/हिज्जे फरक पर्न गएकोले सोही अनुसार अभिलेख मिलान गरिदिनुहुन अनुरोध गर्दछु।",
  },
  RELATIONSHIP: {
    label: "नाता प्रमाणित निबेदन (Relationship Verification)",
    desc: "For certifying family relationships at your Ward Office.",
    recipient: "श्री वडा अध्यक्ष ज्यू,\nसम्बन्धित वडा कार्यालय",
    subject: "नाता प्रमाणित गरिपाऊँ बारे ।",
    bodyPrefix:
      "उपरोक्त विषयमा मेरो परिवारका सदस्यहरूसँगको नाता प्रमाणित गरी प्रमाणपत्र उपलब्ध गराई दिनुहुन संलग्न कागजात सहित निबेदन पेश गर्दछु।",
  },
};

export function NibedanBuilder({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const token = useAppStore((s) => s.token);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [autoNepali, setAutoNepali] = useState(true);
  const [vaultMsg, setVaultMsg] = useState<string | null>(null);

  const loadVaultMut = useMutation({
    mutationFn: endpoints.getProfileVault,
    onSuccess: (v) => {
      if (v.full_name_ne) setValue("fullNameNe", v.full_name_ne);
      if (v.full_name_en) setValue("fullNameEn", v.full_name_en);
      if (v.citizenship_number) setValue("citizenshipNo", v.citizenship_number);
      if (v.citizenship_issue_district) setValue("issueDistrict", v.citizenship_issue_district);
      if (v.father_name_ne) setValue("fatherName", v.father_name_ne);
      const addr = [v.municipality_name, v.ward_number ? `वडा नं. ${v.ward_number}` : "", v.tole_name]
        .filter(Boolean)
        .join(", ");
      if (addr) setValue("address", addr);
      setVaultMsg(lang === "ne" ? "प्रोफाइल भल्टबाट विवरण लोड भयो।" : "Loaded details from Profile Vault.");
    },
    onError: (err) => setVaultMsg(apiErrorMessage(err)),
  });

  const saveVaultMut = useMutation({
    mutationFn: () =>
      endpoints.updateProfileVault({
        full_name_ne: values.fullNameNe ?? "",
        full_name_en: values.fullNameEn ?? "",
        citizenship_number: values.citizenshipNo ?? "",
        citizenship_issue_district: values.issueDistrict ?? "",
        father_name_ne: values.fatherName ?? "",
        tole_name: values.address ?? "",
      }),
    onSuccess: () =>
      setVaultMsg(lang === "ne" ? "प्रोफाइल भल्टमा सुरक्षित गरियो।" : "Saved to Citizen Profile Vault."),
    onError: (err) => setVaultMsg(apiErrorMessage(err)),
  });

  const {
    register,
    setValue,
    trigger,
    control,
    formState: { errors },
  } = useForm<NibedanValues>({
    resolver: zodResolver(nibedanSchema),
    defaultValues: {
      templateType: "WADA_SIFARIS",
      recipientOffice: TEMPLATES.WADA_SIFARIS.recipient,
      fullNameNe: "राम बहादुर श्रेष्ठ",
      fullNameEn: "Ram Bahadur Shrestha",
      citizenshipNo: "२७-०१-७५-०१२३४",
      issueDistrict: "काठमाडौं",
      address: "काठमाडौं महानगरपालिका वडा नं. १०, बानेश्वर",
      fatherName: "हरि बहादुर श्रेष्ठ",
      subject: TEMPLATES.WADA_SIFARIS.subject,
      details:
        "राहदानी नवीकरण प्रयोजनका लागि स्थायी बसोबास तथा ठेगाना सिफारिस आवश्यक परेको व्यहोरा अनुरोध छ।",
      dateBs: "२०८३/०९/०१",
    },
  });

  const values = useWatch({ control });
  const tpl = TEMPLATES[values.templateType ?? "WADA_SIFARIS"];

  const goToStep = async (target: 1 | 2 | 3) => {
    if (target <= step) {
      setStepError(null);
      setStep(target);
      return;
    }
    if (step === 1 || target >= 2) {
      const ok1 = await trigger(["templateType", "dateBs"]);
      if (!ok1) {
        setStepError(
          lang === "ne"
            ? "कृपया अगाडि बढ्नुअघि निबेदनको प्रकार र मिति (वि.सं.) भर्नुहोस्।"
            : "Please complete the required Letter Type and Date (B.S.) before continuing.",
        );
        return;
      }
    }
    if (target === 3) {
      const ok2 = await trigger([
        "fullNameNe",
        "fullNameEn",
        "citizenshipNo",
        "issueDistrict",
        "fatherName",
        "address",
      ]);
      if (!ok2) {
        setStepError(
          lang === "ne"
            ? "कृपया चरण ३ मा जानुअघि सबै आवश्यक (*) व्यक्तिगत विवरण भर्नुहोस्।"
            : "Please fill in all required (*) personal & citizenship fields before proceeding.",
        );
        return;
      }
    }
    setStepError(null);
    setStep(target);
  };

  const handleTemplateChange = (nextType: NibedanValues["templateType"]) => {
    setValue("templateType", nextType);
    setValue("recipientOffice", TEMPLATES[nextType].recipient);
    setValue("subject", TEMPLATES[nextType].subject);
  };

  /**
   * Registers a Nepali-script field so users can type in English (Romanized Nepali)
   * and have each completed word/number automatically converted to Devanagari.
   */
  const nepaliField = (name: keyof NibedanValues) => {
    const reg = register(name);
    return {
      ...reg,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (autoNepali) {
          const converted = toDevanagari(e.target.value, false);
          if (converted !== e.target.value) {
            e.target.value = converted;
          }
        }
        reg.onChange(e);
      },
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (autoNepali) {
          const converted = toDevanagari(e.target.value, true);
          if (converted !== e.target.value) {
            e.target.value = converted;
            setValue(name, converted, { shouldValidate: true });
          }
        }
        reg.onBlur(e);
      },
    };
  };

  const steps = [
    { id: 1 as const, label: lang === "ne" ? "१. ढाँचा छान्नुहोस्" : "1. Letter Type" },
    { id: 2 as const, label: lang === "ne" ? "२. व्यक्तिगत विवरण" : "2. Personal Info" },
    { id: 3 as const, label: lang === "ne" ? "३. कार्यालय र प्रिन्ट" : "3. Office & Print" },
  ];

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-base font-medium text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";
  const labelCls =
    "block text-xs font-bold uppercase tracking-wide text-slate-700 mb-2";

  return (
    <div className="grid gap-6 lg:grid-cols-2 items-start">
      {/* LEFT SIDE: Spacious Official Government Agency Nibedan Form (hidden during print) */}
      <div className="no-print flex flex-col lg:h-[calc(100vh-13rem)] lg:min-h-[600px] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {/* Navy Agency Form Header */}
        <div className="bg-[#1d4382] px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <Landmark className="h-5 w-5 text-amber-300" />
            <h2 className="font-bold text-sm sm:text-base uppercase tracking-wide">
              {lang === "ne"
                ? "आधिकारिक नेपाली निबेदन फारम"
                : "Official Nepali Nibedan Form"}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {token && (
              <>
                <button
                  type="button"
                  onClick={() => loadVaultMut.mutate()}
                  disabled={loadVaultMut.isPending}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/25 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{lang === "ne" ? "भल्ट लोड" : "Load Vault"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => saveVaultMut.mutate()}
                  disabled={saveVaultMut.isPending}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{lang === "ne" ? "भल्ट सेभ" : "Save Vault"}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setAutoNepali((v) => !v)}
              title="Automatically convert Romanized English typing into Nepali Devanagari"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                autoNepali
                  ? "bg-emerald-500 text-white"
                  : "bg-white/15 text-blue-100 hover:bg-white/25"
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span>{autoNepali ? "English → नेपाली: ON" : "English → नेपाली: OFF"}</span>
            </button>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              Step {step} / 3
            </span>
          </div>
        </div>

        {/* Clickable Progress Tabs */}
        {vaultMsg && (
          <div className="bg-blue-50 border-b border-blue-200 px-5 py-2 text-xs font-semibold text-[#1d4382]">
            {vaultMsg}
          </div>
        )}
        <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 shrink-0">
          {steps.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => void goToStep(s.id)}
                className={`flex items-center justify-center gap-1 px-1.5 sm:px-3 py-3 text-[11px] sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[#1d4382] bg-white text-[#1d4382]"
                    : done
                      ? "border-emerald-500 text-emerald-700 hover:bg-white/70"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {done && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
        {stepError && (
          <div className="bg-red-50 border-b border-red-200 px-5 py-2.5 text-xs sm:text-sm font-semibold text-red-700 shrink-0">
            {stepError}
          </div>
        )}

        {/* Scrollable Spacious Form Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 sm:p-7 space-y-6">
          {/* STEP 1: Choose Letter Type */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="rounded-xl border border-blue-100 bg-[#eff4ff]/70 px-4 py-3 text-sm text-[#0f295c] font-medium">
                {lang === "ne"
                  ? "तपाईं कुन प्रयोजनका लागि निबेदन लेख्न चाहनुहुन्छ?"
                  : "1.1 Choose the official Nepali application template you need:"}
              </div>

              <div className="space-y-3.5">
                {Object.entries(TEMPLATES).map(([k, v]) => {
                  const selected = values.templateType === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        handleTemplateChange(k as NibedanValues["templateType"])
                      }
                      className={`w-full text-left rounded-xl border p-4.5 transition-all cursor-pointer ${
                        selected
                          ? "border-[#1d4382] bg-[#eff4ff] ring-1 ring-[#1d4382] shadow-2xs"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="font-bold text-base text-slate-900">{v.label}</div>
                      <div className="text-sm text-slate-600 mt-1">{v.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className={labelCls}>
                  1.2 Date B.S. (मिति वि.सं.) <span className="text-red-600">*</span>
                </label>
                <input {...nepaliField("dateBs")} className={`font-nepali ${inputCls}`} />
              </div>
            </div>
          )}

          {/* STEP 2: Personal & Citizenship Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="rounded-xl border border-blue-100 bg-[#eff4ff]/70 px-4 py-3 text-sm text-[#0f295c] font-medium">
                {lang === "ne"
                  ? "अंग्रेजीमा टाइप गर्नुहोस् (जस्तै: ram bahadur shrestha) — स्पेस थिच्दा स्वतः नेपालीमा परिणत हुनेछ।"
                  : "Type in English (e.g., \"ram bahadur shrestha\") — press Space or Tab and it converts to Nepali Devanagari automatically."}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>
                    2.1 Full Name (नेपाली / Devanagari) <span className="text-red-600">*</span>
                  </label>
                  <input
                    {...nepaliField("fullNameNe")}
                    placeholder="Type e.g. ram bahadur shrestha"
                    className={`font-nepali ${inputCls}`}
                  />
                  {errors.fullNameNe && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullNameNe.message}</p>
                  )}
                </div>

                <div>
                  <label className={labelCls}>
                    2.2 Full Name (English) <span className="text-red-600">*</span>
                  </label>
                  <input {...register("fullNameEn")} className={inputCls} />
                </div>

                <div>
                  <label className={labelCls}>
                    2.3 Citizenship No. (नागरिकता नं.) <span className="text-red-600">*</span>
                  </label>
                  <input
                    {...nepaliField("citizenshipNo")}
                    placeholder="e.g. 27-01-75-01234"
                    className={`font-nepali ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    2.4 Issue District (जारी जिल्ला) <span className="text-red-600">*</span>
                  </label>
                  <input
                    {...nepaliField("issueDistrict")}
                    placeholder="e.g. kathmandu"
                    className={`font-nepali ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    2.5 Father&apos;s Name (बाबुको नाम) <span className="text-red-600">*</span>
                  </label>
                  <input
                    {...nepaliField("fatherName")}
                    placeholder="e.g. hari bahadur shrestha"
                    className={`font-nepali ${inputCls}`}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    2.6 Permanent Address (स्थायी ठेगाना) <span className="text-red-600">*</span>
                  </label>
                  <input
                    {...nepaliField("address")}
                    placeholder="e.g. kathmandu wada 10 baneshwor"
                    className={`font-nepali ${inputCls}`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Recipient Office, Request & Print */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="rounded-xl border border-blue-100 bg-[#eff4ff]/70 px-4 py-3 text-sm text-[#0f295c] font-medium">
                {lang === "ne"
                  ? "सम्बन्धित कार्यालय र व्यहोरा जाँच गरी प्रिन्ट वा PDF सेभ गर्नुहोस्:"
                  : "Verify the recipient office and request text, then print or save as PDF:"}
              </div>

              <div>
                <label className={labelCls}>
                  3.1 Recipient Office (सम्बन्धित कार्यालय) <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={2}
                  {...nepaliField("recipientOffice")}
                  className={`font-nepali ${inputCls}`}
                />
              </div>

              <div>
                <label className={labelCls}>
                  3.2 Subject (विषय) <span className="text-red-600">*</span>
                </label>
                <input {...nepaliField("subject")} className={`font-nepali ${inputCls}`} />
              </div>

              <div>
                <label className={labelCls}>
                  3.3 Request Details (व्यहोरा) <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={4}
                  {...nepaliField("details")}
                  className={`font-nepali ${inputCls}`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Step Controls */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{lang === "ne" ? "पछाडि" : "Back"}</span>
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => void goToStep((step + 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d4382] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#163569] shadow-xs cursor-pointer"
            >
              <span>{lang === "ne" ? "अर्को चरण" : "Next Step"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 shadow-xs cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>{t.nibedan.printBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* RIGHT SIDE: Framed Live A4 Devanagari Document Preview */}
      <div className="flex flex-col lg:h-[calc(100vh-13rem)] lg:min-h-[600px] rounded-2xl border border-slate-200 bg-slate-100/80 overflow-hidden shadow-xs">
        <div className="no-print bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0f295c] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#1d4382]" />
            <span>
              {lang === "ne"
                ? "लाइभ A4 निबेदन पूर्वावलोकन"
                : "Live A4 Official Preview"}
            </span>
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4382] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163569] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.nibedan.printBtn}</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-7">
          <div className="print-only-sheet font-nepali rounded-xl border border-slate-300 bg-white p-5 sm:p-10 shadow-sm text-slate-900 leading-relaxed text-sm sm:text-[16px]">
            <div className="flex justify-end text-sm font-medium">
              <span>मिति: {values.dateBs}</span>
            </div>

            <div className="mt-4 whitespace-pre-line font-semibold">
              {values.recipientOffice}
            </div>

            <div className="mt-6 text-center font-bold underline underline-offset-4">
              विषय: {values.subject}
            </div>

            <div className="mt-6 space-y-4 text-justify">
              <p>महोदय,</p>
              <p>
                {tpl.bodyPrefix} {values.details}
              </p>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-1.5 text-sm">
                <div>
                  <strong>निबेदकको नाम:</strong> {values.fullNameNe} ({values.fullNameEn})
                </div>
                <div>
                  <strong>नागरिकता नं.:</strong> {values.citizenshipNo} (जारी जिल्ला:{" "}
                  {values.issueDistrict})
                </div>
                <div>
                  <strong>बाबुको नाम:</strong> {values.fatherName}
                </div>
                <div>
                  <strong>ठेगाना:</strong> {values.address}
                </div>
              </div>
            </div>

            <div className="mt-14 flex justify-end">
              <div className="w-56 text-center space-y-1 text-sm">
                <div className="border-b border-slate-400 h-8" />
                <div className="font-semibold">निबेदकको दस्तखत</div>
                <div>{values.fullNameNe}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
