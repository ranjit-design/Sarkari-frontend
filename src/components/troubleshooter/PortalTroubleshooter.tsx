"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Landmark,
  Search,
  Wrench,
} from "lucide-react";
import type { Lang } from "@/types/api";
import { DeadlineCalculatorPanel } from "./DeadlineCalculatorPanel";

interface PortalIssue {
  id: string;
  portal: "Nagarik App" | "e-Passport" | "DoTM / Yatayat" | "OCR / Company";
  errorCode: string;
  title_en: string;
  title_ne: string;
  symptom_en: string;
  image: string;
  officialUrl: string;
  steps_en: string[];
  requiredDocs: string[];
  nibedanLink?: boolean;
}

const ISSUES: PortalIssue[] = [
  {
    id: "sim-mismatch",
    portal: "Nagarik App",
    errorCode: "ERR-SIM-01",
    title_en: "SIM Ownership Mismatch ('SIM is not registered in your name')",
    title_ne: "सिम स्वामित्व नमिलेको समस्या (SIM Ownership Mismatch)",
    symptom_en:
      "Nagarik App rejects OTP verification because your NTC or Ncell SIM is registered under a parent's or sibling's citizenship.",
    image: "/images/proc-nid.webp",
    officialUrl: "https://nagarikapp.gov.np/",
    steps_en: [
      "Visit your nearest Nepal Telecom (NTC) or Ncell Customer Care Center with your Original Citizenship Certificate.",
      "Request a 'SIM Ownership Transfer' (सिम नामसारी) or purchase a new SIM registered under your own citizenship.",
      "Wait up to 24 hours for telecom KYC sync, then retry Nagarik App verification.",
    ],
    requiredDocs: ["Original Citizenship Certificate", "Active NTC/Ncell SIM Card"],
  },
  {
    id: "bs-ad-date",
    portal: "Nagarik App",
    errorCode: "ERR-DOB-02",
    title_en: "B.S. / A.D. Date of Birth Discrepancy",
    title_ne: "जन्म मिति (वि.सं. र ई.सं.) नमिलेको समस्या",
    symptom_en:
      "Citizenship shows B.S. date only, while your SEE/SLC transcript or NID conversion differs by 1 day in A.D.",
    image: "/images/nepal-gov-hero.webp",
    officialUrl: "https://donidcr.gov.np/",
    steps_en: [
      "Verify the official B.S.-to-A.D. conversion used by your District Administration Office (CDO).",
      "Obtain a Ward Recommendation (वडा सिफारिस) confirming both dates belong to the same individual.",
      "Submit a record alignment (अभिलेख मिलान / संशोधन) application at CDO before booking biometrics.",
    ],
    requiredDocs: ["Original Citizenship", "SEE/SLC Marksheet", "Ward Recommendation Letter"],
    nibedanLink: true,
  },
  {
    id: "spelling-mismatch",
    portal: "e-Passport",
    errorCode: "ERR-NAME-03",
    title_en: "English Spelling Difference (e.g., Shrestha vs. Srestha)",
    title_ne: "अंग्रेजी हिज्जे फरक परेको (जस्तै: Shrestha र Srestha)",
    symptom_en:
      "Citizenship English spelling does not match your academic certificate, NID slip, or previous passport.",
    image: "/images/proc-passport.webp",
    officialUrl: "https://nepalpassport.gov.np/",
    steps_en: [
      "Generate an English spelling alignment nibedan for your Ward Office.",
      "Get CDO record verification (प्रतिलिपि / संशोधन) if the citizenship itself contains a typo.",
      "Carry both the original citizenship and the CDO/Ward alignment letter to your biometric slot.",
    ],
    requiredDocs: ["Original Citizenship", "Previous Passport / Academic Transcript", "Samsodhan Nibedan"],
    nibedanLink: true,
  },
  {
    id: "dotm-slot-stuck",
    portal: "DoTM / Yatayat",
    errorCode: "ERR-DOTM-04",
    title_en: "Biometric Slot Stuck or 'Already Registered' Error",
    title_ne: "लाइसेन्स अनलाइन फारम र बायोमेट्रिक त्रुटि",
    symptom_en:
      "DoTM portal shows an existing pending application or fails to send OTP after submitting.",
    image: "/images/proc-bluebook.webp",
    officialUrl: "https://dotm.gov.np/",
    steps_en: [
      "Wait 15 minutes before retrying OTP; avoid opening multiple application tabs simultaneously.",
      "If an expired visit date blocks a new booking, visit the Help Desk (सहायता कक्ष) at your Yatayat office with your citizenship to reset the reference.",
    ],
    requiredDocs: ["Original Citizenship", "Previous Application Reference / Printout"],
  },
  {
    id: "ocr-name-reject",
    portal: "OCR / Company",
    errorCode: "ERR-OCR-05",
    title_en: "Company Name Rejection or MOA/AOA Format Error",
    title_ne: "कम्पनी नाम अस्वीकृत वा प्रबन्धपत्र/नियमावली त्रुटि",
    symptom_en:
      "OCR portal rejects your proposed company name for similarity or flags missing promoter signatures on MOA/AOA.",
    image: "/images/proc-company.webp",
    officialUrl: "https://ocr.gov.np/",
    steps_en: [
      "Search existing registered names on the OCR portal before submitting 3 distinct name alternatives.",
      "Ensure every page of the MOA and AOA carries promoter initials and witness signatures.",
      "Attach a valid Ward/Rental tax receipt for the registered office address.",
    ],
    requiredDocs: ["Promoters' Citizenship Copies", "Signed MOA/AOA", "Office Rental Agreement"],
  },
];

const PORTAL_FILTERS = [
  "ALL",
  "Nagarik App",
  "e-Passport",
  "DoTM / Yatayat",
  "OCR / Company",
] as const;

export function PortalTroubleshooter({ lang }: { lang: Lang }) {
  const [portalFilter, setPortalFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(ISSUES[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ISSUES.filter((item) => {
      if (portalFilter !== "ALL" && item.portal !== portalFilter) return false;
      if (!q) return true;
      return (
        item.title_en.toLowerCase().includes(q) ||
        item.title_ne.toLowerCase().includes(q) ||
        item.symptom_en.toLowerCase().includes(q) ||
        item.errorCode.toLowerCase().includes(q)
      );
    });
  }, [portalFilter, search]);

  const activeIssue =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? ISSUES[0];

  return (
    <div className="space-y-6">
      <DeadlineCalculatorPanel lang={lang} />

      {/* Government Portal Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#1d4382] px-5 py-3 text-white flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Wrench className="h-4 w-4 text-amber-300" />
            {lang === "ne"
              ? "सरकारी पोर्टल त्रुटि निवारण प्रणाली"
              : "Official Portal Error Diagnostic Center"}
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
            {filtered.length} Guide(s)
          </span>
        </div>

        <div className="p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {PORTAL_FILTERS.map((pf) => (
              <button
                key={pf}
                type="button"
                onClick={() => setPortalFilter(pf)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  portalFilter === pf
                    ? "bg-[#1d4382] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {pf === "ALL" ? (lang === "ne" ? "सबै पोर्टल" : "All Portals") : pf}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search error code, SIM, DOB, OTP..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50/60 pl-9 pr-3 py-2 text-sm focus:border-[#1d4382] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Equal-Height 2-Column Diagnostic Split */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left List of Portal Issues */}
        <div className="lg:col-span-5 space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 text-center">
              No matching portal guides found.
            </div>
          ) : (
            filtered.map((issue) => {
              const selected = activeIssue.id === issue.id;
              return (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => setSelectedId(issue.id)}
                  className={`w-full text-left flex items-center gap-3.5 rounded-xl border p-3.5 transition-all cursor-pointer ${
                    selected
                      ? "border-[#1d4382] bg-[#eff4ff] shadow-xs ring-1 ring-[#1d4382]"
                      : "border-slate-200 bg-white hover:border-[#1d4382]/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={issue.image}
                    alt={issue.portal}
                    className="h-16 w-20 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#1d4382] border border-blue-200">
                        {issue.portal}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {issue.errorCode}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                      {lang === "ne" ? issue.title_ne : issue.title_en}
                    </h2>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Resolution Detail Panel */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="relative h-48 sm:h-56 w-full bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeIssue.image}
              alt={activeIssue.title_en}
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-transparent"
            />
            <div className="absolute bottom-4 left-5 right-5 text-white space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#1d4382] px-2.5 py-0.5 text-[11px] font-bold">
                  {activeIssue.portal}
                </span>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-mono">
                  {activeIssue.errorCode}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold leading-snug drop-shadow-xs">
                {lang === "ne" ? activeIssue.title_ne : activeIssue.title_en}
              </h3>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-800 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs uppercase tracking-wide text-amber-900 block mb-0.5">
                  Symptom / Portal Message
                </strong>
                {activeIssue.symptom_en}
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Landmark className="h-4 w-4 text-[#1d4382]" />
                <span>Step-by-Step Resolution</span>
              </h4>
              <ol className="space-y-2">
                {activeIssue.steps_en.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-800"
                  >
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1d4382] text-[11px] font-bold text-white mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Carry These Supporting Documents
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeIssue.requiredDocs.map((doc) => (
                  <span
                    key={doc}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {doc}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {activeIssue.nibedanLink ? (
                <Link
                  href={`/${lang}/nibedan`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4382] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163569]"
                >
                  <span>Generate Alignment Nibedan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span />
              )}

              <a
                href={activeIssue.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#1d4382] hover:bg-slate-50"
              >
                <span>Open Official Portal (.gov.np)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
