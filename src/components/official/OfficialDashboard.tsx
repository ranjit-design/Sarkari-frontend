"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  History,
  Loader2,
  Lock,
  MessageSquareWarning,
  Plus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { AuthDialog } from "@/components/shared/AuthDialog";
import type {
  GrievanceDTO,
  Lang,
  NoticeCategory,
  OfficialProcedureDTO,
} from "@/types/api";

type Tab = "procedures" | "grievances" | "notices" | "audit";

export function OfficialDashboard({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const user = useAppStore((s) => s.user);
  const token = useAppStore((s) => s.token);
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("procedures");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Procedure inline edit state
  const [editingProc, setEditingProc] = useState<OfficialProcedureDTO | null>(null);
  const [editFee, setEditFee] = useState("");
  const [editDays, setEditDays] = useState("");
  const [editCycle, setEditCycle] = useState("");
  const [notifyUsers, setNotifyUsers] = useState(true);

  // Grievance response state
  const [replyGrievanceId, setReplyGrievanceId] = useState<number | null>(null);
  const [replyStatus, setReplyStatus] = useState<GrievanceDTO["status"]>("RESOLVED");
  const [replyText, setReplyText] = useState("");

  // New notice state
  const [noticeCategory, setNoticeCategory] = useState<NoticeCategory>("POLICY_CHANGE");
  const [noticeTitleEn, setNoticeTitleEn] = useState("");
  const [noticeTitleNe, setNoticeTitleNe] = useState("");
  const [noticeBodyEn, setNoticeBodyEn] = useState("");
  const [noticeIssuer, setNoticeIssuer] = useState("");
  const [noticeUrl, setNoticeUrl] = useState("");
  const [noticeDeadline, setNoticeDeadline] = useState("");

  const isOfficial = Boolean(token && user?.is_staff);

  const overviewQ = useQuery({
    queryKey: ["officialOverview"],
    queryFn: endpoints.officialOverview,
    enabled: isOfficial,
  });

  const procsQ = useQuery({
    queryKey: ["officialProcedures"],
    queryFn: endpoints.officialProcedures,
    enabled: isOfficial && tab === "procedures",
  });

  const grievancesQ = useQuery({
    queryKey: ["officialGrievances"],
    queryFn: endpoints.officialGrievances,
    enabled: isOfficial && tab === "grievances",
  });

  const noticesQ = useQuery({
    queryKey: ["officialNotices"],
    queryFn: endpoints.officialNotices,
    enabled: isOfficial && tab === "notices",
  });

  const auditQ = useQuery({
    queryKey: ["officialAuditLogs"],
    queryFn: endpoints.auditLogs,
    enabled: isOfficial && tab === "audit",
  });

  const verifyNowMut = useMutation({
    mutationFn: endpoints.officialVerifyProcedureNow,
    onSuccess: (p) => {
      setStatusMsg(`Verified "${p.title_en}" as of today.`);
      queryClient.invalidateQueries({ queryKey: ["officialProcedures"] });
      queryClient.invalidateQueries({ queryKey: ["officialOverview"] });
    },
    onError: (err) => setStatusMsg(apiErrorMessage(err)),
  });

  const updateProcMut = useMutation({
    mutationFn: () =>
      endpoints.officialUpdateProcedure(editingProc!.id, {
        base_gov_fee_npr: editFee,
        estimated_days: Number(editDays) || 1,
        review_cycle_days: Number(editCycle) || 90,
        notify_saved_users: notifyUsers,
      }),
    onSuccess: (p) => {
      setStatusMsg(`Updated "${p.title_en}" and marked verified today.`);
      setEditingProc(null);
      queryClient.invalidateQueries({ queryKey: ["officialProcedures"] });
      queryClient.invalidateQueries({ queryKey: ["officialOverview"] });
    },
    onError: (err) => setStatusMsg(apiErrorMessage(err)),
  });

  const respondGrievanceMut = useMutation({
    mutationFn: () =>
      endpoints.officialRespondGrievance(replyGrievanceId!, {
        status: replyStatus,
        official_response: replyText.trim(),
      }),
    onSuccess: (g) => {
      setStatusMsg(`Updated ticket ${g.ticket_no} to ${g.status_display}.`);
      setReplyGrievanceId(null);
      setReplyText("");
      queryClient.invalidateQueries({ queryKey: ["officialGrievances"] });
      queryClient.invalidateQueries({ queryKey: ["officialOverview"] });
    },
    onError: (err) => setStatusMsg(apiErrorMessage(err)),
  });

  const createNoticeMut = useMutation({
    mutationFn: () =>
      endpoints.officialCreateNotice({
        category: noticeCategory,
        title_en: noticeTitleEn.trim(),
        title_ne: noticeTitleNe.trim(),
        body_en: noticeBodyEn.trim(),
        issuing_body: noticeIssuer.trim(),
        source_url: noticeUrl.trim(),
        deadline: noticeDeadline || null,
        is_active: true,
      }),
    onSuccess: () => {
      setStatusMsg("Published new official public notice.");
      setNoticeTitleEn("");
      setNoticeTitleNe("");
      setNoticeBodyEn("");
      setNoticeIssuer("");
      setNoticeUrl("");
      setNoticeDeadline("");
      queryClient.invalidateQueries({ queryKey: ["officialNotices"] });
      queryClient.invalidateQueries({ queryKey: ["officialOverview"] });
    },
    onError: (err) => setStatusMsg(apiErrorMessage(err)),
  });

  if (!token || !user) {
    return (
      <>
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-4 shadow-xs">
          <Lock className="h-10 w-10 text-[#104e9e] mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">
            {isNe
              ? "आधिकारिक कर्मचारी ड्यासबोर्डका लागि लग-इन गर्नुहोस्"
              : "Official Staff Sign-In Required"}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {isNe
              ? "सेवा नियम, शुल्क, सूचना र गुनासो अद्यावधिक गर्न कर्मचारी (Staff) खाताबाट लग-इन गर्नुहोस्।"
              : "Sign in with an authorized staff/admin account to update procedures, publish notices, and respond to grievances."}
          </p>
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="rounded-xl bg-[#104e9e] px-6 py-3 text-sm font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
          >
            {isNe ? "कर्मचारी लग-इन" : "Sign In as Official"}
          </button>
        </div>
        <AuthDialog lang={lang} open={authOpen} onClose={() => setAuthOpen(false)} />
      </>
    );
  }

  if (!user.is_staff) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-2 text-red-900">
        <ShieldCheck className="h-9 w-9 text-red-700 mx-auto" />
        <h2 className="text-lg font-bold">Staff / Official Access Only</h2>
        <p className="text-sm">
          Signed in as <strong>{user.username}</strong>, which is a citizen account. Only
          authorized organization officials (<code>is_staff=True</code>) can access this console.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 Clean Government KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-[#b91c1c] shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "अद्यावधिक गर्नुपर्ने सेवा" : "Procedures Due for Review"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#b91c1c] mt-1">
            {overviewQ.data?.stale_procedures ?? 0}{" "}
            <span className="text-sm font-semibold text-slate-500">
              / {overviewQ.data?.total_procedures ?? 0}
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-amber-500 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "बाँकी नागरिक गुनासो" : "Open Gunaso Tickets"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">
            {overviewQ.data?.open_grievances ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-[#104e9e] shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "जाँच बाँकी कागजात" : "Pending Document Audits"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#104e9e] mt-1">
            {overviewQ.data?.pending_audits ?? 0}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 border-t-4 border-t-emerald-600 shadow-2xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {isNe ? "सक्रिय सूचनाहरू" : "Active Public Notices"}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">
            {overviewQ.data?.active_notices ?? 0}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-blue-200 bg-[#eff4ff] px-4 py-3 text-sm font-semibold text-[#0f295c] flex items-center justify-between">
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Clean Government Portal Tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-slate-200 bg-slate-50">
          {[
            { id: "procedures" as const, en: "Procedures & Rules", ne: "सेवा र नियम", Icon: FileText },
            { id: "grievances" as const, en: "Gunaso Queue", ne: "गुनासो कक्ष", Icon: MessageSquareWarning },
            { id: "notices" as const, en: "Public Notices", ne: "सूचना प्रकाशन", Icon: BellRing },
            { id: "audit" as const, en: "Audit Trail", ne: "अडिट अभिलेख", Icon: History },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[#104e9e] bg-white text-[#104e9e]"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                <t.Icon className="h-4 w-4 shrink-0" />
                <span>{isNe ? t.ne : t.en}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Procedures & Rule Freshness */}
        {tab === "procedures" && (
          <div className="p-5 sm:p-6 space-y-5">
            {editingProc && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProcMut.mutate();
                }}
                className="rounded-xl border border-blue-200 bg-[#eff4ff] p-5 space-y-4"
              >
                <div className="font-bold text-[#0f295c] text-sm sm:text-base">
                  Updating: {editingProc.title_en}
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Gov Fee (NPR)
                    </label>
                    <input
                      required
                      value={editFee}
                      onChange={(e) => setEditFee(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Estimated Working Days
                    </label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={editDays}
                      onChange={(e) => setEditDays(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Review Cycle (Days)
                    </label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={editCycle}
                      onChange={(e) => setEditCycle(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyUsers}
                    onChange={(e) => setNotifyUsers(e.target.checked)}
                    className="h-4 w-4 accent-[#104e9e]"
                  />
                  <span>Notify citizens who saved this checklist</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={updateProcMut.isPending}
                    className="rounded-lg bg-[#104e9e] px-4 py-2 text-xs font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
                  >
                    Save &amp; Mark Verified
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProc(null)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {procsQ.isLoading ? (
              <div className="text-sm text-slate-500 flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading procedures...
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Procedure</th>
                      <th className="px-4 py-3">Gov Fee</th>
                      <th className="px-4 py-3">Days</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(procsQ.data ?? []).map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{p.title_en}</div>
                          <div className="text-xs text-slate-500">
                            Verified: {new Date(p.last_verified_at).toLocaleDateString()} • Cycle:{" "}
                            {p.review_cycle_days}d
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold">NPR {p.base_gov_fee_npr}</td>
                        <td className="px-4 py-3">{p.estimated_days}d</td>
                        <td className="px-4 py-3">
                          {p.is_stale ? (
                            <span className="rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                              Review Due
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Fresh
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProc(p);
                              setEditFee(p.base_gov_fee_npr);
                              setEditDays(String(p.estimated_days));
                              setEditCycle(String(p.review_cycle_days));
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => verifyNowMut.mutate(p.id)}
                            disabled={verifyNowMut.isPending}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#104e9e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0d3f80] cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" /> Verify Today
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Citizen Grievance Queue */}
        {tab === "grievances" && (
          <div className="p-5 sm:p-6 space-y-4">
            {replyGrievanceId && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  respondGrievanceMut.mutate();
                }}
                className="rounded-xl border border-blue-200 bg-[#eff4ff] p-4 space-y-3"
              >
                <div className="text-sm font-bold text-[#0f295c]">
                  Respond to Grievance #{replyGrievanceId}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value as GrievanceDTO["status"])}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="FORWARDED">Forwarded to Office</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                  <input
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Official response / action taken..."
                    className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#104e9e] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Save Response
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyGrievanceId(null)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {grievancesQ.isLoading ? (
              <div className="text-sm text-slate-500">Loading grievances...</div>
            ) : !(grievancesQ.data?.length ?? 0) ? (
              <div className="text-sm text-slate-500">No grievances submitted yet.</div>
            ) : (
              <div className="space-y-3">
                {grievancesQ.data?.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#104e9e]">{g.ticket_no}</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold">
                          {g.status_display}
                        </span>
                        <span className="text-slate-500">{g.office_display}</span>
                      </div>
                      <div className="font-bold text-slate-900 text-sm">{g.subject}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyGrievanceId(g.id);
                        setReplyStatus(g.status);
                        setReplyText(g.official_response || "");
                      }}
                      className="rounded-lg bg-[#104e9e] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
                    >
                      Respond / Update
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Publish & Manage Public Notices */}
        {tab === "notices" && (
          <div className="p-5 sm:p-6 space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createNoticeMut.mutate();
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4"
            >
              <div className="text-sm font-bold text-[#0f295c] flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#104e9e]" />
                <span>Publish New Official Notice</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <select
                  value={noticeCategory}
                  onChange={(e) => setNoticeCategory(e.target.value as NoticeCategory)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="VACANCY">Vacancy (Lok Sewa)</option>
                  <option value="EXAM">Exam &amp; Results</option>
                  <option value="OFFICE_NOTICE">Office Notice</option>
                  <option value="POLICY_CHANGE">Rule / Policy Change</option>
                  <option value="HOLIDAY">Public Holiday</option>
                </select>
                <input
                  required
                  value={noticeIssuer}
                  onChange={(e) => setNoticeIssuer(e.target.value)}
                  placeholder="Issuing Body (e.g. Department of Passports)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="date"
                  value={noticeDeadline}
                  onChange={(e) => setNoticeDeadline(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  value={noticeTitleEn}
                  onChange={(e) => setNoticeTitleEn(e.target.value)}
                  placeholder="Notice Title (English)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  value={noticeTitleNe}
                  onChange={(e) => setNoticeTitleNe(e.target.value)}
                  placeholder="Notice Title (Nepali - Optional)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  value={noticeBodyEn}
                  onChange={(e) => setNoticeBodyEn(e.target.value)}
                  placeholder="Short summary..."
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={noticeUrl}
                  onChange={(e) => setNoticeUrl(e.target.value)}
                  placeholder="Official URL (https://...gov.np)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={createNoticeMut.isPending}
                className="rounded-lg bg-[#104e9e] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
              >
                Publish Notice
              </button>
            </form>

            <div className="space-y-2.5">
              {(noticesQ.data ?? []).map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-bold text-[#0f295c]">{n.title_en}</span>
                    <div className="text-xs text-slate-500">
                      {n.category_display} • {n.issuing_body} • {n.published_bs}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Compliance & Audit Trail */}
        {tab === "audit" && (
          <div className="p-5 sm:p-6">
            {auditQ.isLoading ? (
              <div className="text-sm text-slate-500">Loading audit logs...</div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(auditQ.data?.results ?? []).map((a) => (
                      <tr key={a.id}>
                        <td className="px-4 py-2.5 text-slate-500">
                          {new Date(a.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-[#0f295c]">{a.action}</td>
                        <td className="px-4 py-2.5">{a.actor_username ?? "system"}</td>
                        <td className="px-4 py-2.5 font-mono">
                          {a.target_type}:{a.target_id}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
