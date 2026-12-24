"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  Briefcase,
  FileCheck2,
  Landmark,
  Loader2,
  MapPin,
  Search,
  Shield,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { apiErrorMessage, endpoints, redirectToGateway } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import type { Lang, PaymentProvider, ServicePackage } from "@/types/api";
import { AuthDialog } from "@/components/shared/AuthDialog";

const AGENT_THEME: Record<
  ServicePackage["agent_type"],
  { border: string; badge: string; headerBg: string }
> = {
  CA: {
    border: "border-t-4 border-t-[#1d4382]",
    badge: "bg-[#eff4ff] text-[#1d4382] border-blue-200",
    headerBg: "bg-gradient-to-b from-[#eff4ff]/80 to-white",
  },
  LAWYER: {
    border: "border-t-4 border-t-red-700",
    badge: "bg-red-50 text-red-800 border-red-200",
    headerBg: "bg-gradient-to-b from-red-50/70 to-white",
  },
  RUNNER: {
    border: "border-t-4 border-t-emerald-700",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    headerBg: "bg-gradient-to-b from-emerald-50/70 to-white",
  },
  PARALEGAL: {
    border: "border-t-4 border-t-amber-600",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    headerBg: "bg-gradient-to-b from-amber-50/70 to-white",
  },
};

const ROLE_FILTERS: Array<{
  value: "ALL" | ServicePackage["agent_type"];
  en: string;
  ne: string;
}> = [
  { value: "ALL", en: "All Specialists", ne: "सबै विशेषज्ञहरू" },
  { value: "CA", en: "Chartered Accountants (CA)", ne: "चार्टर्ड एकाउन्टेन्ट (CA)" },
  { value: "LAWYER", en: "Licensed Lawyers", ne: "इजाजतप्राप्त वकिल" },
  { value: "RUNNER", en: "Vetted Field Runners", ne: "प्रमाणित फिल्ड रनर" },
  { value: "PARALEGAL", en: "Paralegals", ne: "प्यारालिगल" },
];

export function AgentsMarketplace({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const token = useAppStore((s) => s.token);
  const [authOpen, setAuthOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<"ALL" | ServicePackage["agent_type"]>("ALL");
  const [search, setSearch] = useState("");

  const packagesQ = useQuery({
    queryKey: ["packages"],
    queryFn: endpoints.packages,
  });

  const ledgerQ = useQuery({
    queryKey: ["escrowLedger"],
    queryFn: endpoints.escrowLedger,
    enabled: Boolean(token),
  });

  const payMut = useMutation({
    mutationFn: ({
      slug,
      provider,
    }: {
      slug: string;
      provider: PaymentProvider;
    }) =>
      endpoints.initiatePayment({
        provider,
        purpose: "PACKAGE",
        package_slug: slug,
        lang,
      }),
    onSuccess: (payload) => redirectToGateway(payload),
    onError: (err) => setErrorMsg(apiErrorMessage(err)),
  });

  const handleBook = (slug: string, provider: PaymentProvider) => {
    if (!token) {
      setAuthOpen(true);
      return;
    }
    setErrorMsg(null);
    payMut.mutate({ slug, provider });
  };

  const packages = useMemo(() => {
    const raw = packagesQ.data?.results ?? [];
    const q = search.trim().toLowerCase();
    return raw.filter((pkg) => {
      if (roleFilter !== "ALL" && pkg.agent_type !== roleFilter) return false;
      if (!q) return true;
      return (
        pkg.title_en.toLowerCase().includes(q) ||
        pkg.title_ne.toLowerCase().includes(q) ||
        pkg.agent_name.toLowerCase().includes(q) ||
        pkg.city.toLowerCase().includes(q) ||
        pkg.agent_license_number.toLowerCase().includes(q)
      );
    });
  }, [packagesQ.data?.results, roleFilter, search]);

  return (
    <>
      <div className="space-y-6">
        {/* Trust & Escrow Pillars Banner */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              Icon: UserCheck,
              title: isNe ? "लाइसेन्स र पृष्ठभूमि प्रमाणित" : "License & ID Verified",
              desc: isNe
                ? "नेपाल बार काउन्सिल (NBA) र ICAN दर्ता प्रमाणित विशेषज्ञहरू।"
                : "Licensed Lawyers (NBA), CAs (ICAN), and background-checked runners.",
              bg: "bg-[#eff4ff]",
              fg: "text-[#1d4382]",
            },
            {
              Icon: FileCheck2,
              title: isNe ? "निश्चित र पारदर्शी शुल्क" : "Fixed Transparent Pricing",
              desc: isNe
                ? "कुनै दलाल वा लुकेको शुल्क छैन — सरकारी राजस्व र सेवा शुल्क स्पष्ट छ।"
                : "Zero street-broker markups. Government fees are clearly separated.",
              bg: "bg-emerald-50",
              fg: "text-emerald-700",
            },
            {
              Icon: ShieldCheck,
              title: isNe ? "माइलस्टोन एस्क्रो सुरक्षा" : "Milestone Escrow Protection",
              desc: isNe
                ? "तपाईंको भुक्तानी सुरक्षित रहन्छ र काम पूरा भएपछि मात्र रिलिज हुन्छ।"
                : "Funds stay in escrow and release only when each milestone is delivered.",
              bg: "bg-amber-50",
              fg: "text-amber-700",
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs"
            >
              <span
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${pillar.bg} ${pillar.fg}`}
              >
                <pillar.Icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{pillar.title}</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Government Portal Filter Bar */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="bg-[#1d4382] px-5 py-3 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Landmark className="h-4 w-4 text-amber-300" />
              <span>
                {isNe
                  ? "प्रमाणित कानुनी तथा CA सेवा प्याकेजहरू"
                  : "Official Vetted Legal & CA Service Directory"}
              </span>
            </span>
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold">
              {packages.length} {isNe ? "प्याकेज" : "Package(s)"}
            </span>
          </div>

          <div className="p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {ROLE_FILTERS.map((rf) => (
                <button
                  key={rf.value}
                  type="button"
                  onClick={() => setRoleFilter(rf.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    roleFilter === rf.value
                      ? "bg-[#1d4382] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {isNe ? rf.ne : rf.en}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isNe ? "सेवा, नाम वा सहर खोज्नुहोस्..." : "Search package, agent, or city..."
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50/60 pl-9 pr-3 py-2 text-sm focus:border-[#1d4382] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
            {errorMsg}
          </p>
        )}

        {packagesQ.isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-[#1d4382]" />
            Loading verified agent packages...
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            {isNe
              ? "कुनै पनि मिल्दो एजेन्ट प्याकेज फेला परेन।"
              : "No matching verified agent packages found."}
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => {
              const theme = AGENT_THEME[pkg.agent_type] ?? AGENT_THEME.CA;
              return (
                <div
                  key={pkg.id}
                  className={`flex flex-col justify-between rounded-2xl border border-slate-200 ${theme.border} bg-white overflow-hidden shadow-xs hover:shadow-md transition-all`}
                >
                  <div>
                    {/* Card Header */}
                    <div className={`${theme.headerBg} p-5 border-b border-slate-100 space-y-3`}>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${theme.badge}`}
                        >
                          <Briefcase className="h-3 w-3" />
                          {pkg.agent_type_display}
                        </span>
                        {pkg.is_verified && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            {isNe ? "प्रमाणित" : "Verified"}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                        {isNe && pkg.title_ne ? pkg.title_ne : pkg.title_en}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {isNe && pkg.description_ne
                          ? pkg.description_ne
                          : pkg.description_en}
                      </p>
                    </div>

                    {/* Agent Credentials & Escrow Milestones */}
                    <div className="p-5 space-y-4">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs sm:text-sm space-y-1.5">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500">
                            {isNe ? "विशेषज्ञ:" : "Assigned Specialist:"}
                          </span>
                          <span className="font-bold text-slate-900">{pkg.agent_name}</span>
                        </div>
                        {pkg.agent_license_number && (
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">
                              {isNe ? "लाइसेन्स नं.:" : "License No.:"}
                            </span>
                            <span className="font-mono font-semibold text-[#1d4382]">
                              {pkg.agent_license_number}
                            </span>
                          </div>
                        )}
                        {pkg.city && (
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">
                              {isNe ? "सेवा क्षेत्र:" : "Service Area:"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                              <MapPin className="h-3.5 w-3.5 text-red-700" />
                              {pkg.city}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Milestone Escrow Breakdown */}
                      <div className="rounded-xl border border-blue-200 bg-[#eff4ff]/70 p-3.5 space-y-2 text-xs">
                        <div className="font-bold text-[#0f295c] flex items-center gap-1.5 uppercase tracking-wide">
                          <Shield className="h-3.5 w-3.5 text-[#1d4382]" />
                          <span>
                            {isNe ? "माइलस्टोन एस्क्रो तालिका" : "Escrow Release Schedule"}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {pkg.milestones.map((m, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 border border-blue-100 text-slate-700"
                            >
                              <span>{m.title_en}</span>
                              <span className="rounded bg-[#1d4382] px-2 py-0.5 text-[11px] font-bold text-white shrink-0">
                                {m.percentage}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing & Wallet Checkout Footer */}
                  <div className="px-5 pb-5 pt-4 border-t border-slate-100 bg-slate-50/40 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        {isNe ? "निश्चित सेवा शुल्क" : "Fixed Service Fee"}
                      </span>
                      <span className="text-xl font-extrabold text-[#0f295c]">
                        NPR {Number(pkg.service_fee_npr).toLocaleString("en-US")}
                      </span>
                    </div>
                    {pkg.estimated_gov_fee_note && (
                      <p className="text-xs text-slate-500 leading-snug">
                        {pkg.estimated_gov_fee_note}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={payMut.isPending}
                        onClick={() => handleBook(pkg.slug, "ESEWA")}
                        className="rounded-xl bg-emerald-600 px-3 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                      >
                        {isNe ? "eSewa बाट बुक" : "Book (eSewa)"}
                      </button>
                      <button
                        type="button"
                        disabled={payMut.isPending}
                        onClick={() => handleBook(pkg.slug, "KHALTI")}
                        className="rounded-xl bg-purple-700 px-3 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-purple-800 transition-colors cursor-pointer"
                      >
                        {isNe ? "Khalti बाट बुक" : "Book (Khalti)"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Append-Only Escrow Financial Ledger for Authenticated Citizens */}
        {token && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="bg-[#0f295c] px-6 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-amber-300" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                  {isNe ? "मेरो एस्क्रो वित्तीय खाता (Ledger)" : "My Escrow Financial Ledger"}
                </span>
              </div>
              <span className="text-[11px] text-blue-200">
                {isNe ? "अपरिवर्तनीय अभिलेख" : "Append-only audit trail"}
              </span>
            </div>
            <div className="overflow-x-auto">
              {ledgerQ.isLoading ? (
                <div className="p-6 text-xs text-slate-500">Loading ledger entries...</div>
              ) : !ledgerQ.data?.length ? (
                <div className="p-6 text-xs text-slate-500">
                  {isNe
                    ? "अहिलेसम्म कुनै एस्क्रो कारोबार अभिलेख छैन।"
                    : "No escrow ledger entries recorded for your account yet."}
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">Tx #</th>
                      <th className="px-4 py-3">Entry Type</th>
                      <th className="px-4 py-3">Amount (NPR)</th>
                      <th className="px-4 py-3">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ledgerQ.data.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5 font-mono text-slate-700">
                          #{row.payment_transaction_id}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-[#0f295c]">{row.entry_type}</td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">
                          NPR {Number(row.amount_npr).toLocaleString("en-US")}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      <AuthDialog lang={lang} open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
