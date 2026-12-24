"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  Clock,
  ExternalLink,
  Landmark,
  LayoutGrid,
  Loader2,
  MapPin,
  Phone,
  Radio,
  Send,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import { getOfficeTheme } from "@/lib/office-themes";
import { getDict } from "@/lib/i18n";
import type { CheckInTag, GovOffice, Lang } from "@/types/api";

const OfficeMap = dynamic(
  () => import("./OfficeMap").then((m) => m.OfficeMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-xs text-slate-500">
        Loading OpenStreetMap...
      </div>
    ),
  },
);

const TAG_OPTIONS: Array<{ tag: CheckInTag; label: string; ne: string; color: string }> = [
  {
    tag: "SERVER_WORKING",
    label: "Server Working",
    ne: "सर्भर चलिरहेको",
    color: "bg-emerald-50 text-emerald-800 border-emerald-300",
  },
  {
    tag: "SERVER_DOWN",
    label: "Server Down",
    ne: "सर्भर डाउन",
    color: "bg-red-50 text-red-800 border-red-300",
  },
  {
    tag: "SHORT_QUEUE",
    label: "Short Queue (<30m)",
    ne: "कम भीड (<३० मि.)",
    color: "bg-emerald-50 text-emerald-800 border-emerald-300",
  },
  {
    tag: "LONG_QUEUE",
    label: "Long Queue (2+ hrs)",
    ne: "लामो लाइन (२+ घण्टा)",
    color: "bg-amber-50 text-amber-800 border-amber-300",
  },
  {
    tag: "TOKENS_FINISHED",
    label: "Tokens Finished",
    ne: "टोकन सकियो",
    color: "bg-rose-50 text-rose-800 border-rose-300",
  },
  {
    tag: "PHOTOCOPY_OPEN",
    label: "Photocopy Shop Open",
    ne: "फोटोकपी पसल खुला",
    color: "bg-blue-50 text-blue-800 border-blue-300",
  },
];

export function CrowdRadarFeed({
  lang,
  officeId,
  allOffices,
}: {
  lang: Lang;
  officeId: number;
  allOffices: GovOffice[];
}) {
  const t = getDict(lang);
  const isNe = lang === "ne";
  const queryClient = useQueryClient();
  const [selectedTag, setSelectedTag] = useState<CheckInTag>("SERVER_WORKING");
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const statusQ = useQuery({
    queryKey: ["officeStatus", officeId],
    queryFn: () => endpoints.officeStatus(officeId),
    refetchInterval: 30_000,
  });

  const checkInMutation = useMutation({
    mutationFn: () =>
      endpoints.createCheckIn(officeId, {
        status_tag: selectedTag,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      setComment("");
      setSubmitError(null);
      queryClient.invalidateQueries({ queryKey: ["officeStatus", officeId] });
    },
    onError: (err) => setSubmitError(apiErrorMessage(err)),
  });

  const office = statusQ.data?.office ?? allOffices.find((o) => o.id === officeId);

  return (
    <div className="space-y-6">
      {/* Back to directory + quick switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/${lang}/offices`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#1d4382] hover:bg-slate-50 shadow-2xs"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isNe ? "सबै ९२०+ कार्यालयहरू" : "All 920+ Offices"}</span>
        </Link>
        {allOffices.slice(0, 4).map((o) => (
          <Link
            key={o.id}
            href={`/${lang}/offices/${o.id}`}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              o.id === officeId
                ? "border-[#1d4382] bg-[#eff4ff] text-[#1d4382]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate max-w-[200px]">
              {isNe && o.name_ne ? o.name_ne : o.name_en}
            </span>
          </Link>
        ))}
      </div>

      {statusQ.isLoading && !office ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-[#1d4382]" />
          Loading office intelligence...
        </div>
      ) : !office ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          Office #{officeId} not found.
        </div>
      ) : (
        <>
          {/* Full-Width Official Government Office Profile Banner */}
          {(() => {
            const theme = getOfficeTheme(office.office_type);
            const Icon = theme.Icon;
            return (
              <section
                className={`rounded-2xl border border-slate-200 ${theme.border} bg-white overflow-hidden shadow-xs`}
              >
                <div className={`${theme.gradient} px-6 py-8 text-center space-y-3 border-b border-slate-200`}>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold shadow-2xs ${theme.badgeBg} ${theme.badgeText}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{office.office_type_display}</span>
                  </span>

                  <h2
                    className={`text-2xl sm:text-4xl font-extrabold leading-snug ${theme.headingText}`}
                  >
                    {isNe && office.name_ne ? office.name_ne : office.name_en}
                  </h2>

                  <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-red-700 shrink-0" />
                      <span>{office.address_en || "Nepal"}</span>
                    </span>
                    {office.contact_phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-4 w-4 text-[#1d4382]" />
                        <span>{office.contact_phone}</span>
                      </span>
                    )}
                    {office.official_website && (
                      <a
                        href={office.official_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#1d4382] hover:underline"
                      >
                        <span>{isNe ? "आधिकारिक वेबसाइट" : "Official Website"}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Structured Operating Hours Bar */}
                <div className="bg-amber-50/70 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-700 shrink-0" />
                    <span>{t.offices.hours}:</span>
                    <span className="font-semibold text-amber-900">
                      {t.offices.fridayNotice}
                    </span>
                  </div>
                  {Object.entries(office.operating_hours || {}).length > 0 && (
                    <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
                      {Object.entries(office.operating_hours).map(([k, v]) => (
                        <span key={k} className="rounded bg-white px-2.5 py-1 border border-amber-200">
                          <strong className="uppercase">{k.replace(/_/g, " ")}:</strong> {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })()}

          {/* Trust-Scored Office Intelligence Banner */}
          {statusQ.data?.intelligence && (
            <div
              className={`rounded-2xl border px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs ${
                statusQ.data.intelligence.health_level === "GOOD"
                  ? "border-emerald-300 bg-emerald-50/80 text-emerald-900"
                  : statusQ.data.intelligence.health_level === "WARNING"
                    ? "border-amber-300 bg-amber-50/80 text-amber-900"
                    : statusQ.data.intelligence.health_level === "CRITICAL"
                      ? "border-red-300 bg-red-50/80 text-red-900"
                      : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-3">
                <Radio className="h-5 w-5 shrink-0" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                    {isNe ? "विश्वास-अंकित कार्यालय अवस्था (२४ घण्टा)" : "Trust-Weighted Office Intelligence (24h)"}
                  </div>
                  <div className="text-base font-extrabold">
                    {statusQ.data.intelligence.health_badge}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-lg bg-white/80 border border-current/20 px-3 py-1">
                  {statusQ.data.intelligence.recent_valid_count}{" "}
                  {isNe ? "प्रमाणित रिपोर्ट" : "verified report(s)"}
                </span>
                <span className="rounded-lg bg-white/80 border border-current/20 px-3 py-1">
                  {statusQ.data.intelligence.health_level}
                </span>
              </div>
            </div>
          )}

          {/* Equal 2-Column Portal Workspace: Left (Windows + Map) | Right (Check-In Form + Live Feed) */}
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* LEFT 7 COLS: Counter Windows (Phat) + Office Map */}
            <div className="lg:col-span-7 space-y-6">
              {/* Counter / Window (Phat) UI */}
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                <div className="bg-[#1d4382] px-6 py-3.5 text-white flex items-center justify-between">
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                    <LayoutGrid className="h-4 w-4 text-amber-300" />
                    <span>{t.offices.phatGuide} (Window / झ्याल नं.)</span>
                  </h3>
                  <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
                    {office.phat_guide.length} Window(s)
                  </span>
                </div>

                <div className="p-6">
                  {office.phat_guide.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No counter walkthrough added yet for this office.
                    </p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {office.phat_guide.map((step, i) => (
                        <div
                          key={`${step.counter}-${i}`}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1d4382] px-2.5 py-1 text-xs font-bold text-white">
                              #{i + 1} • {step.counter}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-800 leading-relaxed">
                            {step.task}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Map Panel */}
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                <div className="bg-slate-100 border-b border-slate-200 px-6 py-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-700" />
                    <span>{isNe ? "कार्यालय नक्सा (OpenStreetMap)" : "Office Location Map"}</span>
                  </span>
                  <a
                    href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(
                      `${office.name_en} Nepal`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4382] hover:underline"
                  >
                    <span>Open Map</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="p-5">
                  {office.latitude && office.longitude ? (
                    <OfficeMap
                      latitude={Number(office.latitude)}
                      longitude={Number(office.longitude)}
                      officeName={office.name_en}
                    />
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600 space-y-2">
                      <MapPin className="h-6 w-6 text-slate-400 mx-auto" />
                      <p>
                        {isNe
                          ? `${office.address_en || "नेपाल"} को नक्सा निर्देशांक चाँडै थपिनेछ।`
                          : `Exact GPS pin for ${office.address_en || office.name_en} is being verified.`}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLS: Official Live Status Form + Citizen Check-In Feed */}
            <div className="lg:col-span-5 space-y-6">
              {/* Official Check-In Form */}
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                <div className="bg-[#1d4382] px-6 py-3.5 text-white flex items-center justify-between">
                  <h3 className="font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                    <Landmark className="h-4 w-4 text-amber-300" />
                    <span>{t.offices.postCheckIn}</span>
                  </h3>
                  <Radio className="h-4 w-4 text-emerald-300" />
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-2">
                      1. {isNe ? "हालको अवस्था छान्नुहोस्" : "Select Current Office Status"}{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {TAG_OPTIONS.map((opt) => (
                        <button
                          key={opt.tag}
                          type="button"
                          onClick={() => setSelectedTag(opt.tag)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold text-left cursor-pointer transition-all ${
                            selectedTag === opt.tag
                              ? `${opt.color} ring-2 ring-[#1d4382]`
                              : "border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {isNe ? opt.ne : opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-2">
                      2. {isNe ? "थप विवरण (ऐच्छिक)" : "Citizen Observation Note (Optional)"}
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={t.offices.commentPlaceholder}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {submitError && (
                    <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={checkInMutation.isPending}
                    onClick={() => checkInMutation.mutate()}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4382] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163569] disabled:opacity-60 shadow-xs cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>{t.offices.submitCheckIn}</span>
                  </button>
                </div>
              </div>

              {/* Live Citizen Feed */}
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                <div className="bg-slate-100 border-b border-slate-200 px-6 py-3 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                    {t.offices.liveFeed}
                  </h3>
                  <span className="text-xs font-semibold text-[#1d4382]">
                    {statusQ.data?.recent_check_ins.length ?? 0} report(s)
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {(statusQ.data?.active_tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {statusQ.data!.active_tags.map((item) => (
                        <span
                          key={item.status_tag}
                          className="rounded-full bg-[#eff4ff] border border-blue-200 px-2.5 py-1 text-xs font-semibold text-[#1d4382]"
                        >
                          {item.status_tag} ({item.count})
                        </span>
                      ))}
                    </div>
                  )}

                  <ul className="divide-y divide-slate-100">
                    {(statusQ.data?.recent_check_ins ?? []).length === 0 ? (
                      <li className="py-4 text-center text-sm text-slate-500">
                        {isNe
                          ? "पछिल्लो ६ घण्टामा कुनै अपडेट छैन। पहिलो अपडेट पठाउनुहोस्!"
                          : "No check-ins in the last 6 hours. Be the first to report!"}
                      </li>
                    ) : (
                      statusQ.data!.recent_check_ins.map((ci) => (
                        <li key={ci.id} className="py-3 space-y-1 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900">{ci.status_label}</span>
                            <span className="text-xs text-slate-400">
                              {new Date(ci.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          {ci.comment && (
                            <p className="text-xs sm:text-sm text-slate-600">{ci.comment}</p>
                          )}
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
