"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  FileWarning,
  Landmark,
  Loader2,
  MessageSquareWarning,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import type { GrievanceCategory, GrievanceDTO, Lang } from "@/types/api";

const CATEGORIES: Array<{ value: GrievanceCategory; en: string; ne: string }> = [
  { value: "SERVICE_DELAY", en: "Service Delay / Unnecessary Visits", ne: "सेवा ढिलासुस्ती / अनावश्यक दौडधुप" },
  { value: "BRIBERY_DEMAND", en: "Bribe / Extra Fee Demanded", ne: "घुस वा अतिरिक्त शुल्क माग" },
  { value: "STAFF_BEHAVIOUR", en: "Staff Behaviour", ne: "कर्मचारीको व्यवहार" },
  { value: "WRONG_INFORMATION", en: "Wrong / Unclear Information", ne: "गलत वा अस्पष्ट जानकारी" },
  { value: "SYSTEM_DOWN", en: "Server / Online System Down", ne: "सर्भर वा अनलाइन प्रणाली समस्या" },
  { value: "DOCUMENT_ERROR", en: "Error in Issued Document", ne: "जारी कागजातमा त्रुटि" },
  { value: "OTHER", en: "Other", ne: "अन्य" },
];

const STATUS_BADGE: Record<GrievanceDTO["status"], string> = {
  SUBMITTED: "bg-blue-50 text-[#104e9e] border-blue-200",
  UNDER_REVIEW: "bg-amber-50 text-amber-800 border-amber-200",
  FORWARDED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  RESOLVED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-700 border-slate-300",
};

export function GrievancePortal({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const token = useAppStore((s) => s.token);
  const queryClient = useQueryClient();

  // Submit form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [officeName, setOfficeName] = useState("");
  const [category, setCategory] = useState<GrievanceCategory>("SERVICE_DELAY");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [createdTicket, setCreatedTicket] = useState<GrievanceDTO | null>(null);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  // Tracker state
  const [trackTicket, setTrackTicket] = useState("");
  const [trackPhone, setTrackPhone] = useState("");

  const statsQ = useQuery({
    queryKey: ["grievanceStats"],
    queryFn: endpoints.grievanceStats,
  });

  const mineQ = useQuery({
    queryKey: ["myGrievances"],
    queryFn: endpoints.myGrievances,
    enabled: Boolean(token),
  });

  const createMut = useMutation({
    mutationFn: () =>
      endpoints.createGrievance({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        office_name_text: officeName.trim(),
        category,
        subject: subject.trim(),
        description: description.trim(),
      }),
    onSuccess: (res) => {
      setCreatedTicket(res);
      setSubmitErr(null);
      setTrackTicket(res.ticket_no);
      setTrackPhone(phone.trim());
      setSubject("");
      setDescription("");
      queryClient.invalidateQueries({ queryKey: ["grievanceStats"] });
      queryClient.invalidateQueries({ queryKey: ["myGrievances"] });
    },
    onError: (err) => setSubmitErr(apiErrorMessage(err)),
  });

  const trackMut = useMutation({
    mutationFn: () => endpoints.trackGrievance(trackTicket.trim(), trackPhone.trim()),
  });

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm sm:text-base text-slate-900 focus:border-[#104e9e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";
  const labelCls = "block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5";

  return (
    <div className="space-y-6">
      {/* Transparency Stats Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-[#104e9e] shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "दर्ता भएका गुनासो" : "Total Grievances Logged"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#0f295c] mt-1">
            {statsQ.data?.total ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-amber-500 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "छानबिन तथा प्रक्रियामा" : "Under Review / Forwarded"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">
            {statsQ.data?.in_progress ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-emerald-600 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "समाधान भएका" : "Resolved Cases"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">
            {statsQ.data?.resolved ?? 0}
          </div>
        </div>
      </div>

      {/* Equal 2-Column Government Gunaso Portal */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* LEFT 7 COLS: Submit Official Grievance Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="bg-[#104e9e] px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MessageSquareWarning className="h-5 w-5 text-amber-300" />
              <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
                {isNe ? "नागरिक गुनासो दर्ता फारम (Gunaso)" : "Register Citizen Grievance (Gunaso)"}
              </h2>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
              Ticket Tracked
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMut.mutate();
            }}
            className="p-6 space-y-4"
          >
            {createdTicket && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-1">
                <div className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>
                    {isNe ? "गुनासो सफलतापूर्वक दर्ता भयो!" : "Grievance Registered Successfully!"}
                  </span>
                </div>
                <div>
                  Ticket No: <strong className="font-mono">{createdTicket.ticket_no}</strong> •
                  Submitted (B.S.): <strong>{createdTicket.submitted_bs}</strong>
                </div>
              </div>
            )}

            {submitErr && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-700">
                {submitErr}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>
                  {isNe ? "पूरा नाम" : "Full Name"} <span className="text-red-600">*</span>
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sita Sharma"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  {isNe ? "मोबाइल नम्बर (१० अंक)" : "Mobile Number (Nepal)"}{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>
                  {isNe ? "सम्बन्धित कार्यालय" : "Government Office"}{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  required
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  placeholder="e.g. Yatayat Ekantakuna / Ward 10"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isNe ? "गुनासोको प्रकार" : "Grievance Category"}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GrievanceCategory)}
                  className={inputCls}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {isNe ? c.ne : c.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>
                {isNe ? "गुनासोको विषय" : "Subject"} <span className="text-red-600">*</span>
              </label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of the issue"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>
                {isNe ? "विस्तृत विवरण (कम्तीमा २० अक्षर)" : "Detailed Description (min 20 chars)"}{" "}
                <span className="text-red-600">*</span>
              </label>
              <textarea
                required
                minLength={20}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention counter/phat number, date, and what happened..."
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>
                {isNe ? "इमेल (ऐच्छिक)" : "Email (Optional)"}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              disabled={createMut.isPending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#b91c1c] px-6 py-3 text-sm sm:text-base font-bold text-white hover:bg-[#991b1b] disabled:opacity-60 cursor-pointer"
            >
              {createMut.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{isNe ? "गुनासो दर्ता गर्नुहोस्" : "Submit Official Grievance"}</span>
            </button>
          </form>
        </div>

        {/* RIGHT 5 COLS: Public Ticket Tracker & My Grievances */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="bg-[#0f295c] px-6 py-4 text-white flex items-center gap-2.5">
              <Search className="h-5 w-5 text-amber-300" />
              <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
                {isNe ? "टिकट स्थिति जाँच (Track Ticket)" : "Track Grievance Status"}
              </h2>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                trackMut.mutate();
              }}
              className="p-6 space-y-4"
            >
              <div>
                <label className={labelCls}>Ticket Number</label>
                <input
                  required
                  value={trackTicket}
                  onChange={(e) => setTrackTicket(e.target.value)}
                  placeholder="GR-20261226-XXXXXX"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Registered Mobile Number</label>
                <input
                  required
                  value={trackPhone}
                  onChange={(e) => setTrackPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                disabled={trackMut.isPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#104e9e] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
              >
                {trackMut.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>{isNe ? "स्थिति हेर्नुहोस्" : "Check Ticket Status"}</span>
              </button>

              {trackMut.isError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {apiErrorMessage(trackMut.error)}
                </div>
              )}

              {trackMut.data && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0f295c]">
                      {trackMut.data.ticket_no}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        STATUS_BADGE[trackMut.data.status]
                      }`}
                    >
                      {trackMut.data.status_display}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{trackMut.data.subject}</div>
                  <div className="text-xs text-slate-600">
                    Office: {trackMut.data.office_display} • {trackMut.data.submitted_bs}
                  </div>
                  {trackMut.data.official_response && (
                    <div className="rounded-lg bg-white border border-emerald-200 p-3 text-xs text-emerald-900">
                      <strong>Official Response:</strong> {trackMut.data.official_response}
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>

          {token && (mineQ.data?.results?.length ?? 0) > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="bg-slate-100 border-b border-slate-200 px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Landmark className="h-4 w-4 text-[#104e9e]" />
                <span>{isNe ? "मेरा दर्ता भएका गुनासोहरू" : "My Submitted Grievances"}</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {mineQ.data?.results.map((g) => (
                  <div key={g.id} className="p-4 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#104e9e]">{g.ticket_no}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          STATUS_BADGE[g.status]
                        }`}
                      >
                        {g.status_display}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-900">{g.subject}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 flex items-start gap-2.5">
            <FileWarning className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              {isNe
                ? "तपाईंको फोन नम्बर र गोप्य विवरण सार्वजनिक रूपमा देखाइँदैन; केवल टिकट नम्बर र फोन नम्बर मिल्दा मात्र स्थिति हेर्न मिल्छ।"
                : "Privacy safeguard: Your phone number and email are never shown publicly. Tracking requires both Ticket No. and registered phone."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
