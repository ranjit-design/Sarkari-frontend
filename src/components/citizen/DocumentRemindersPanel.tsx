"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AuthDialog } from "@/components/shared/AuthDialog";
import type { Lang, ReminderDocType } from "@/types/api";

const DOC_TYPES: Array<{ value: ReminderDocType; en: string; ne: string }> = [
  { value: "PASSPORT", en: "Passport", ne: "राहदानी (Passport)" },
  { value: "DRIVING_LICENSE", en: "Driving Licence", ne: "सवारी चालक अनुमतिपत्र" },
  { value: "BLUEBOOK_TAX", en: "Bluebook / Vehicle Tax", ne: "ब्लुबुक / सवारी कर" },
  { value: "VEHICLE_INSURANCE", en: "Vehicle Insurance", ne: "सवारी बीमा" },
  { value: "WARD_SIFARIS", en: "Ward Recommendation (Sifaris)", ne: "वडा सिफारिस (३५ दिन)" },
  { value: "POLICE_REPORT", en: "Police Clearance Report", ne: "प्रहरी चारित्रिक प्रमाणपत्र" },
  { value: "WORK_PERMIT", en: "Labour Permit / Visa", ne: "श्रम स्वीकृति / भिसा" },
  { value: "TAX_RETURN", en: "Business Tax Return / Renewal", ne: "व्यवसाय कर / नवीकरण" },
  { value: "OTHER", en: "Other Document", ne: "अन्य कागजात" },
];

export function DocumentRemindersPanel({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const token = useAppStore((s) => s.token);
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);

  const [docType, setDocType] = useState<ReminderDocType>("PASSPORT");
  const [label, setLabel] = useState("");
  const [referenceHint, setReferenceHint] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [remindDaysBefore, setRemindDaysBefore] = useState("30");
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const remindersQ = useQuery({
    queryKey: ["documentReminders"],
    queryFn: endpoints.reminders,
    enabled: Boolean(token),
  });

  const createMut = useMutation({
    mutationFn: () =>
      endpoints.createReminder({
        doc_type: docType,
        label: label.trim(),
        reference_hint: referenceHint.trim(),
        expiry_date: expiryDate,
        remind_days_before: Number(remindDaysBefore) || 30,
      }),
    onSuccess: () => {
      setLabel("");
      setReferenceHint("");
      setExpiryDate("");
      setErrMsg(null);
      queryClient.invalidateQueries({ queryKey: ["documentReminders"] });
    },
    onError: (err) => setErrMsg(apiErrorMessage(err)),
  });

  const deleteMut = useMutation({
    mutationFn: endpoints.deleteReminder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documentReminders"] }),
  });

  if (!token) {
    return (
      <>
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4 shadow-xs">
          <Lock className="h-10 w-10 text-[#104e9e] mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">
            {isNe
              ? "कागजात म्याद रिमाइन्डर हेर्न लग-इन गर्नुहोस्"
              : "Sign In to Track Your Document Expiry Dates"}
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            {isNe
              ? "राहदानी, लाइसेन्स, ब्लुबुक कर र वडा सिफारिसको म्याद सुरक्षित रूपमा ट्र्याक गर्नुहोस्।"
              : "Track Passport, Driving Licence, Bluebook Tax, and Sifaris expiry dates privately. Only optional last 4 digits are stored."}
          </p>
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="rounded-xl bg-[#104e9e] px-6 py-3 text-sm font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
          >
            {isNe ? "लग-इन / दर्ता गर्नुहोस्" : "Sign In / Create Account"}
          </button>
        </div>
        <AuthDialog lang={lang} open={authOpen} onClose={() => setAuthOpen(false)} />
      </>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#104e9e] focus:bg-white focus:outline-none";
  const labelCls = "block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5";

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* LEFT 5 COLS: Add Document Reminder Form */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#104e9e] px-6 py-4 text-white flex items-center gap-2.5">
          <Plus className="h-5 w-5 text-amber-300" />
          <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
            {isNe ? "नयाँ कागजात रिमाइन्डर थप्नुहोस्" : "Add Document Expiry Tracker"}
          </h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMut.mutate();
          }}
          className="p-6 space-y-4"
        >
          {errMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 font-medium">
              {errMsg}
            </div>
          )}

          <div>
            <label className={labelCls}>{isNe ? "कागजातको प्रकार" : "Document Type"}</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as ReminderDocType)}
              className={inputCls}
            >
              {DOC_TYPES.map((d) => (
                <option key={d.value} value={d.value}>
                  {isNe ? d.ne : d.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>{isNe ? "शीर्षक (ऐच्छिक)" : "Label (Optional)"}</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Father's Passport / Bike Ba 92 Pa"
              className={inputCls}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>
                {isNe ? "म्याद सकिने मिति (A.D.)" : "Expiry Date (A.D.)"}{" "}
                <span className="text-red-600">*</span>
              </label>
              <input
                required
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                {isNe ? "कति दिन अघि सम्झाउने" : "Remind Days Before"}
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={remindDaysBefore}
                onChange={(e) => setRemindDaysBefore(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>
              {isNe ? "पछिल्लो ४ अंक मात्र (गोपनीयताको लागि)" : "Last 4 Digits Hint (Optional)"}
            </label>
            <input
              maxLength={4}
              value={referenceHint}
              onChange={(e) => setReferenceHint(e.target.value)}
              placeholder="e.g. 4321 (never enter full ID)"
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={createMut.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#104e9e] px-5 py-3 text-sm font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
          >
            {createMut.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
            <span>{isNe ? "रिमाइन्डर सुरक्षित गर्नुहोस्" : "Save Expiry Reminder"}</span>
          </button>
        </form>
      </div>

      {/* RIGHT 7 COLS: Active Reminders List */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#0f295c] px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-5 w-5 text-amber-300" />
            <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
              {isNe ? "मेरा कागजात म्याद सूची" : "My Document Renewal Schedule"}
            </h2>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
            {remindersQ.data?.length ?? 0} Item(s)
          </span>
        </div>

        <div className="p-6">
          {remindersQ.isLoading ? (
            <div className="text-sm text-slate-500 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading reminders...
            </div>
          ) : !remindersQ.data?.length ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
              {isNe
                ? "अहिलेसम्म कुनै कागजात थपिएको छैन। बायाँ फारमबाट थप्नुहोस्।"
                : "No document reminders added yet. Add your Passport, Licence, or Bluebook on the left."}
            </div>
          ) : (
            <div className="space-y-3">
              {remindersQ.data.map((rem) => {
                const badgeCls =
                  rem.reminder_status === "EXPIRED"
                    ? "bg-red-50 text-red-800 border-red-200"
                    : rem.reminder_status === "DUE_SOON"
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200";
                return (
                  <div
                    key={rem.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm sm:text-base">
                          {rem.label || rem.doc_type_display}
                        </span>
                        {rem.reference_hint && (
                          <span className="rounded bg-white border border-slate-200 px-2 py-0.5 font-mono text-xs text-slate-600">
                            ••••{rem.reference_hint}
                          </span>
                        )}
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeCls}`}>
                          {rem.reminder_status === "EXPIRED" ? (
                            <span className="inline-flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" /> Expired ({Math.abs(rem.days_left)}d ago)
                            </span>
                          ) : rem.reminder_status === "DUE_SOON" ? (
                            <span>Due in {rem.days_left}d</span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Valid ({rem.days_left}d left)
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        Expiry: <strong>{rem.expiry_bs}</strong> ({rem.expiry_date}) • Notify{" "}
                        {rem.remind_days_before}d prior
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteMut.mutate(rem.id)}
                      title="Delete reminder"
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:text-red-700 hover:border-red-200 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
