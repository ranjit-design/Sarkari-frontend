"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Landmark,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import { apiErrorMessage, endpoints, redirectToGateway } from "@/lib/api";
import { getProcedureImage } from "@/lib/place-images";
import { useAppStore } from "@/lib/store";
import type {
  AuditUploadSlot,
  DocumentAuditRequest,
  Lang,
  PaymentProvider,
  ProcedureSummary,
  ReviewStatus,
} from "@/types/api";
import { AuthDialog } from "@/components/shared/AuthDialog";

/** Compress images client-side via Canvas before uploading to save 4G data. */
async function compressImageIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 450 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.82),
    );
    if (!blob) return file;
    const safeName = file.name.replace(/\.[^.]+$/, ".jpg");
    return new File([blob], safeName, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

const STATUS_BADGE: Record<ReviewStatus, { label: string; cls: string }> = {
  PENDING_PAYMENT: {
    label: "Pending Payment",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  IN_REVIEW: {
    label: "In Human Review",
    cls: "bg-blue-50 text-blue-800 border-blue-200",
  },
  READY_TO_VISIT: {
    label: "Ready to Visit",
    cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  FIX_REQUIRED: {
    label: "Fix Required",
    cls: "bg-red-50 text-red-800 border-red-200",
  },
};

const AUDIT_CATEGORIES: Array<{ key: string; label: string }> = [
  { key: "identity_spelling_match", label: "Identity & Spelling Match" },
  { key: "document_validity_dates", label: "Document Validity & Dates" },
  { key: "stamps_signatures_copies", label: "Stamps, Signatures & Copies" },
  { key: "image_photo_compliance", label: "Image & Photo Compliance" },
  { key: "jurisdiction_match", label: "Jurisdiction & Ward Match" },
];

export function AuditWorkbench({
  lang,
  procedures,
  initialProcedureId,
}: {
  lang: Lang;
  procedures: ProcedureSummary[];
  initialProcedureId?: number;
}) {
  const isNe = lang === "ne";
  const queryClient = useQueryClient();
  const user = useAppStore((s) => s.user);
  const token = useAppStore((s) => s.token);
  const [authOpen, setAuthOpen] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedProcedureId, setSelectedProcedureId] = useState<number>(
    initialProcedureId ?? procedures[0]?.id ?? 1,
  );
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [districtId, setDistrictId] = useState<number | null>(null);
  const [municipalityId, setMunicipalityId] = useState<number | null>(null);
  const [activeAuditId, setActiveAuditId] = useState<number | null>(null);
  const [uploadingSlotKey, setUploadingSlotKey] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedProc =
    procedures.find((p) => p.id === selectedProcedureId) ?? procedures[0];
  const previewImage = selectedProc
    ? getProcedureImage(selectedProc.category, selectedProc.slug)
    : "/images/office-admin.webp";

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

  const auditsQ = useQuery({
    queryKey: ["audits"],
    queryFn: endpoints.audits,
    enabled: Boolean(token),
  });

  const createAuditMut = useMutation({
    mutationFn: () => endpoints.createAudit(selectedProcedureId, municipalityId),
    onSuccess: (created) => {
      setActiveAuditId(created.id);
      setErrorMsg(null);
      setStep(2);
      queryClient.invalidateQueries({ queryKey: ["audits"] });
    },
    onError: (err) => setErrorMsg(apiErrorMessage(err)),
  });

  const uploadMut = useMutation({
    mutationFn: async ({
      auditId,
      slot,
      file,
    }: {
      auditId: number;
      slot: AuditUploadSlot;
      file: File;
    }) => {
      setUploadingSlotKey(slot.key);
      const compressed = await compressImageIfNeeded(file);
      return endpoints.uploadAuditFile(
        auditId,
        slot.requirement_id,
        slot.name_en,
        compressed,
        (pct) => setUploadProgress(pct),
      );
    },
    onSuccess: () => {
      setUploadingSlotKey(null);
      setUploadProgress(null);
      setErrorMsg(null);
      queryClient.invalidateQueries({ queryKey: ["audits"] });
    },
    onError: (err) => {
      setUploadingSlotKey(null);
      setUploadProgress(null);
      setErrorMsg(apiErrorMessage(err));
    },
  });

  const payMut = useMutation({
    mutationFn: ({
      auditId,
      provider,
    }: {
      auditId: number;
      provider: PaymentProvider;
    }) =>
      endpoints.initiatePayment({
        provider,
        purpose: "AUDIT",
        audit_request_id: auditId,
        lang,
      }),
    onSuccess: (payload) => redirectToGateway(payload),
    onError: (err) => setErrorMsg(apiErrorMessage(err)),
  });

  const audits: DocumentAuditRequest[] = auditsQ.data?.results ?? [];
  const currentAudit =
    audits.find((a) => a.id === activeAuditId) ?? audits[0] ?? null;

  const canEnterStep2 = currentAudit !== null;
  const canEnterStep3 = currentAudit !== null && currentAudit.files.length > 0;

  const goToAuditStep = (target: 1 | 2 | 3) => {
    if (target === 2 && !canEnterStep2) {
      setErrorMsg(
        isNe
          ? "कृपया पहिले सेवा छान्नुहोस् र आवेदन सिर्जना गर्नुहोस्।"
          : "Please select a service and start or resume an audit draft first.",
      );
      return;
    }
    if (target === 3 && !canEnterStep3) {
      setErrorMsg(
        isNe
          ? "कृपया भुक्तानी गर्नुअघि कम्तीमा एक कागजात अपलोड गर्नुहोस्।"
          : "Please upload at least one required document before proceeding to payment.",
      );
      return;
    }
    setErrorMsg(null);
    setStep(target);
  };

  const auditSteps = [
    { id: 1 as const, label: isNe ? "१. सेवा छान्नुहोस्" : "1. Select Service" },
    { id: 2 as const, label: isNe ? "२. कागजात अपलोड" : "2. Upload Documents" },
    { id: 3 as const, label: isNe ? "३. भुक्तानी र ट्र्याक" : "3. Pay & Track" },
  ];

  const selectCls =
    "w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";
  const labelCls =
    "block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5";

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {/* LEFT SIDE: Static Service Template Image + Audit Inspection Checklist */}
        <aside className="flex flex-col lg:h-[calc(100vh-13rem)] lg:min-h-[580px] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="relative w-full flex-1 min-h-[220px] bg-slate-900 border-b border-slate-200 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage}
              alt={selectedProc?.title_en ?? "Document Audit"}
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent"
            />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <span className="rounded-full bg-[#1d4382] px-2.5 py-0.5 text-[11px] font-bold">
                Pre-Visit Human Audit
              </span>
              <h2 className="mt-1.5 text-lg sm:text-xl font-bold drop-shadow-xs">
                {selectedProc
                  ? isNe && selectedProc.title_ne
                    ? selectedProc.title_ne
                    : selectedProc.title_en
                  : "Document Verification"}
              </h2>
            </div>
          </div>

          <div className="p-5 shrink-0 space-y-3.5 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <div className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                What Reviewers Verify Before Your Visit
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  B.S. / A.D. Date Alignment
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  Ward Stamp &amp; Signature
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  English/Nepali Spelling Match
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  Tax &amp; Bluebook Validity
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Privacy Safeguard:</strong> EXIF location metadata is stripped,
                files are watermarked (
                <em>&ldquo;Submitted for Sarkari Sathi Review Only&rdquo;</em>), and
                purged 7 days post-completion.
              </span>
            </div>
          </div>
        </aside>

        {/* RIGHT SIDE: Equal-Height Authentic Government Agency Audit Form */}
        <div className="flex flex-col lg:h-[calc(100vh-13rem)] lg:min-h-[580px] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="bg-[#1d4382] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <Landmark className="h-5 w-5 text-amber-300" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-50">
                {isNe
                  ? "पूर्व-कागजात जाँच आवेदन फारम"
                  : "Official Pre-Visit Audit Form"}
              </span>
            </div>
            {user && (
              <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
                Step {step} / 3
              </span>
            )}
          </div>

          {!user || !token ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <Lock className="h-10 w-10 text-[#1d4382]" />
              <h3 className="text-xl font-bold text-slate-900">
                {isNe
                  ? "कागजात जाँचको लागि लग-इन आवश्यक छ"
                  : "Sign In to Upload Private Documents"}
              </h3>
              <p className="text-sm text-slate-600 max-w-md">
                Citizen IDs and bluebooks are EXIF-stripped, watermarked, and accessible
                only to you and your assigned reviewer.
              </p>
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="rounded-xl bg-[#1d4382] px-6 py-3 text-sm font-semibold text-white hover:bg-[#163569] cursor-pointer"
              >
                Sign In / Create Account
              </button>
            </div>
          ) : (
            <>
              {/* Stepper Tabs */}
              <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 shrink-0">
                {auditSteps.map((s) => {
                  const active = step === s.id;
                  const done = step > s.id;
                  const locked =
                    (s.id === 2 && !canEnterStep2) || (s.id === 3 && !canEnterStep3);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToAuditStep(s.id)}
                      aria-disabled={locked}
                      className={`flex items-center justify-center gap-1 px-1.5 sm:px-3 py-3.5 text-[11px] sm:text-sm font-semibold border-b-2 transition-colors ${
                        active
                          ? "border-[#1d4382] bg-white text-[#1d4382] cursor-pointer"
                          : done
                            ? "border-emerald-500 text-emerald-700 cursor-pointer"
                            : locked
                              ? "border-transparent text-slate-400 cursor-not-allowed opacity-70"
                              : "border-transparent text-slate-500 hover:text-slate-800 cursor-pointer"
                      }`}
                    >
                      {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      <span className="truncate">{s.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
                {errorMsg && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs sm:text-sm text-red-700 font-medium">
                    {errorMsg}
                  </p>
                )}

                {/* STEP 1: Select Service & Municipality */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-blue-100 bg-[#eff4ff]/70 px-4 py-3 text-xs sm:text-sm text-[#0f295c] font-medium">
                      {isNe
                        ? "आफ्नो सेवा र नगरपालिका छान्नुहोस् — सोही अनुसार कागजात अपलोड स्लटहरू तयार हुनेछन्।"
                        : "Select your target service and municipality to generate dedicated document upload slots."}
                    </div>

                    <div>
                      <label className={labelCls}>
                        1.1 Target Government Service{" "}
                        <span className="text-red-600">*</span>
                      </label>
                      <select
                        value={selectedProcedureId}
                        onChange={(e) => setSelectedProcedureId(Number(e.target.value))}
                        className={selectCls}
                      >
                        {procedures.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title_en} (Audit Fee: NPR{" "}
                            {p.optional_service_fee_npr || "250.00"})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>1.2 Province</label>
                        <select
                          value={provinceId ?? ""}
                          onChange={(e) => {
                            setProvinceId(e.target.value ? Number(e.target.value) : null);
                            setDistrictId(null);
                            setMunicipalityId(null);
                          }}
                          className={selectCls}
                        >
                          <option value="">Optional...</option>
                          {(provincesQ.data ?? []).map((p) => (
                            <option key={p.id} value={p.id}>
                              {isNe && p.name_ne ? p.name_ne : p.name_en}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelCls}>1.3 District</label>
                        <select
                          value={districtId ?? ""}
                          disabled={!provinceId}
                          onChange={(e) => {
                            setDistrictId(e.target.value ? Number(e.target.value) : null);
                            setMunicipalityId(null);
                          }}
                          className={selectCls}
                        >
                          <option value="">Optional...</option>
                          {(districtsQ.data ?? []).map((d) => (
                            <option key={d.id} value={d.id}>
                              {isNe && d.name_ne ? d.name_ne : d.name_en}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelCls}>1.4 Municipality</label>
                        <select
                          value={municipalityId ?? ""}
                          disabled={!districtId}
                          onChange={(e) =>
                            setMunicipalityId(
                              e.target.value ? Number(e.target.value) : null,
                            )
                          }
                          className={selectCls}
                        >
                          <option value="">Optional...</option>
                          {(municipalitiesQ.data ?? []).map((m) => (
                            <option key={m.id} value={m.id}>
                              {isNe && m.name_ne ? m.name_ne : m.name_en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Fee & SLA Summary Strip */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700">
                        Audit Fee:{" "}
                        <strong className="text-[#0f295c]">
                          NPR {selectedProc?.optional_service_fee_npr || "250.00"}
                        </strong>
                      </span>
                      <span className="text-slate-600">
                        SLA: <strong>2–4 Hours</strong> •{" "}
                        <strong className="text-emerald-700">1 Free Re-check Included</strong>
                      </span>
                    </div>

                    {audits.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                          <AlertCircle className="h-3.5 w-3.5 text-slate-500" />
                          <span>Or Resume an Existing Audit Request</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {audits.map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => {
                                setActiveAuditId(a.id);
                                setStep(a.status === "PENDING_PAYMENT" ? 2 : 3);
                              }}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                currentAudit?.id === a.id
                                  ? "border-[#1d4382] bg-[#eff4ff] text-[#1d4382]"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              #{a.id} {a.procedure_title} ({a.status})
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 2: Dynamic Document Upload Slots */}
                {step === 2 && (
                  <>
                    {!currentAudit ? (
                      <div className="py-8 text-center text-sm text-slate-500 space-y-3">
                        <p>Create an audit request in Step 1 first to generate upload slots.</p>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="rounded-lg bg-[#1d4382] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          Go to Step 1
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-xs text-slate-500">
                              Audit #{currentAudit.id}
                              {currentAudit.municipality_name
                                ? ` • ${currentAudit.municipality_name}`
                                : ""}
                            </span>
                            <h3 className="text-base font-bold text-slate-900">
                              {currentAudit.procedure_title}
                            </h3>
                          </div>
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-bold ${
                              STATUS_BADGE[currentAudit.status].cls
                            }`}
                          >
                            {STATUS_BADGE[currentAudit.status].label}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {currentAudit.upload_slots.map((slot) => {
                            const uploadedForSlot = currentAudit.files.filter(
                              (f) =>
                                (slot.requirement_id !== null &&
                                  f.requirement === slot.requirement_id) ||
                                f.slot_label === slot.name_en,
                            );
                            const latestFile =
                              uploadedForSlot[uploadedForSlot.length - 1] ?? null;
                            const isUploadingThis = uploadingSlotKey === slot.key;

                            return (
                              <div
                                key={slot.key}
                                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-sm font-bold text-slate-900">
                                        {isNe && slot.name_ne ? slot.name_ne : slot.name_en}
                                      </span>
                                      <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                        {slot.copy_type}
                                      </span>
                                      {slot.is_mandatory && (
                                        <span className="text-[10px] font-bold text-red-700">
                                          Required
                                        </span>
                                      )}
                                    </div>
                                    {latestFile && (
                                      <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="font-medium text-slate-600">
                                          {latestFile.original_filename}
                                        </span>
                                        {latestFile.is_watermarked && (
                                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                            <CheckCircle2 className="h-3 w-3" />
                                            Watermarked
                                          </span>
                                        )}
                                        {latestFile.is_approved === false && (
                                          <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                                            <XCircle className="h-3 w-3" />
                                            {latestFile.issue_note || "Fix needed"}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4382] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163569] cursor-pointer shrink-0">
                                    {isUploadingThis ? (
                                      <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        <span>{uploadProgress ?? 0}%</span>
                                      </>
                                    ) : (
                                      <>
                                        <Upload className="h-3.5 w-3.5" />
                                        <span>{latestFile ? "Replace" : "Upload"}</span>
                                      </>
                                    )}
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,application/pdf"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          uploadMut.mutate({
                                            auditId: currentAudit.id,
                                            slot,
                                            file,
                                          });
                                        }
                                        e.target.value = "";
                                      }}
                                    />
                                  </label>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* STEP 3: Pay & Track Audit */}
                {step === 3 && (
                  <>
                    {!currentAudit ? (
                      <div className="py-8 text-center text-sm text-slate-500">
                        Select or create an audit request first.
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="text-xs text-slate-500">
                              Audit #{currentAudit.id}
                            </span>
                            <h3 className="text-lg font-bold text-slate-900">
                              {currentAudit.procedure_title}
                            </h3>
                          </div>
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-bold ${
                              STATUS_BADGE[currentAudit.status].cls
                            }`}
                          >
                            {STATUS_BADGE[currentAudit.status].label}
                          </span>
                        </div>

                        {currentAudit.sla_due_at && (
                          <div className="rounded-xl border border-blue-200 bg-[#eff4ff] px-4 py-2.5 text-xs text-[#0f295c] flex items-center gap-2 font-medium">
                            <Clock className="h-4 w-4 text-[#1d4382]" />
                            <span>
                              Review SLA Target:{" "}
                              <strong>
                                {new Date(currentAudit.sla_due_at).toLocaleString()}
                              </strong>
                            </span>
                          </div>
                        )}

                        {currentAudit.reviewer_summary && (
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 space-y-1">
                            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                              Reviewer Verdict &amp; Instructions
                            </div>
                            <p>{currentAudit.reviewer_summary}</p>
                          </div>
                        )}

                        {/* 5-Category Verification Checklist */}
                        {Object.keys(currentAudit.checklist_checks || {}).length > 0 && (
                          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                              <FileCheck2 className="h-4 w-4 text-[#1d4382]" />
                              <span>5-Point Audit Checklist</span>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2 text-xs">
                              {AUDIT_CATEGORIES.map((cat) => {
                                const val = currentAudit.checklist_checks[cat.key];
                                if (val === undefined) return null;
                                return (
                                  <div
                                    key={cat.key}
                                    className={`flex items-center justify-between rounded-lg px-3 py-2 border ${
                                      val
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                        : "bg-red-50 border-red-200 text-red-800"
                                    }`}
                                  >
                                    <span className="font-medium">{cat.label}</span>
                                    {val ? (
                                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                                    ) : (
                                      <XCircle className="h-4 w-4 shrink-0" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {currentAudit.status === "PENDING_PAYMENT" ? (
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                            <div className="text-sm text-slate-700 flex items-center gap-2 font-medium">
                              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                              <span>
                                Pay NPR{" "}
                                {selectedProc?.optional_service_fee_npr || "250.00"} to
                                enter the human reviewer queue (2–4 hr SLA).
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <button
                                type="button"
                                disabled={payMut.isPending}
                                onClick={() =>
                                  payMut.mutate({
                                    auditId: currentAudit.id,
                                    provider: "ESEWA",
                                  })
                                }
                                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                              >
                                Pay with eSewa
                              </button>
                              <button
                                type="button"
                                disabled={payMut.isPending}
                                onClick={() =>
                                  payMut.mutate({
                                    auditId: currentAudit.id,
                                    provider: "KHALTI",
                                  })
                                }
                                className="rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-800 cursor-pointer"
                              >
                                Pay with Khalti
                              </button>
                            </div>
                          </div>
                        ) : currentAudit.status === "FIX_REQUIRED" &&
                          !currentAudit.recheck_used ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs sm:text-sm font-medium text-amber-900">
                              You have <strong>1 free re-check</strong> remaining. Upload
                              the corrected document in Step 2.
                            </span>
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="rounded-lg bg-[#1d4382] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                            >
                              Upload Corrected File
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Fixed Bottom Step Controls */}
              <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{isNe ? "पछाडि" : "Back"}</span>
                </button>

                {step === 1 && (
                  <button
                    type="button"
                    disabled={createAuditMut.isPending}
                    onClick={() => createAuditMut.mutate()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1d4382] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163569] shadow-xs cursor-pointer"
                  >
                    <span>
                      {createAuditMut.isPending
                        ? "Creating..."
                        : isNe
                          ? "अर्को: कागजात अपलोड"
                          : "Create Audit & Upload"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                {step === 2 && (
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1d4382] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163569] shadow-xs cursor-pointer"
                  >
                    <span>{isNe ? "अर्को: भुक्तानी र ट्र्याक" : "Proceed to Pay & Track"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <AuthDialog lang={lang} open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
