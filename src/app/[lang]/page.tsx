import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  BellRing,
  CalendarClock,
  ClipboardCheck,
  FileText,
  MapPin,
  MessageSquareWarning,
  Wrench,
} from "lucide-react";
import { getDict } from "@/lib/i18n";
import { getProcedures } from "@/lib/server-api";
import type { Lang } from "@/types/api";
import { LandingShowcase } from "@/components/shared/LandingShowcase";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { Footer } from "@/components/shared/Footer";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Lang };
  const t = getDict(lang);
  const procedures = (await getProcedures()) ?? [];

  return (
    <>
      <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-8">
        <LandingShowcase lang={lang} procedures={procedures} />

        {/* Quick Civic Tools */}
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{t.home.quickTools}</h2>
            <Link
              href={`/${lang}/agents`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1d4382] hover:underline"
            >
              <span>{lang === "ne" ? "प्रमाणित एजेन्ट सेवा" : "Verified Legal/CA Agents"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: `/${lang}/nibedan`,
                title: t.nav.nibedan,
                desc:
                  lang === "ne"
                    ? "नेपाली निबेदन तयार गर्नुहोस्"
                    : "Application Letter Builder",
                Icon: FileText,
                bg: "bg-blue-50",
                fg: "text-[#1d4382]",
              },
              {
                href: `/${lang}/offices`,
                title: lang === "ne" ? "कार्यालय र झ्याल" : "Offices & Windows",
                desc:
                  lang === "ne"
                    ? "७७ जिल्लाका सरकारी कार्यालय र झ्याल"
                    : "920+ Offices & Counter Windows",
                Icon: MapPin,
                bg: "bg-emerald-50",
                fg: "text-emerald-700",
              },
              {
                href: `/${lang}/troubleshooter`,
                title: t.nav.troubleshooter,
                desc:
                  lang === "ne"
                    ? "पोर्टल समस्या समाधान"
                    : "Form Trouble Assistance",
                Icon: Wrench,
                bg: "bg-amber-50",
                fg: "text-amber-700",
              },
              {
                href: `/${lang}/audit`,
                title: lang === "ne" ? "कागजात जाँच" : "Document Audit",
                desc:
                  lang === "ne"
                    ? "पूर्व-कागजात प्रमाणीकरण"
                    : "Checklist & Document Verifier",
                Icon: ClipboardCheck,
                bg: "bg-indigo-50",
                fg: "text-indigo-700",
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#1d4382]/40 hover:shadow-md transition-all"
              >
                <span
                  className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tool.bg} ${tool.fg}`}
                >
                  <tool.Icon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#1d4382] truncate">
                    {tool.title}
                  </h3>
                  <p className="text-sm text-slate-500 truncate">{tool.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Citizen Utilities & Public Services (5 New Modules) */}
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {lang === "ne"
                ? "नागरिक सेवा र दैनिक उपकरणहरू"
                : "Citizen Utilities & Public Services"}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                href: `/${lang}/grievances`,
                title: lang === "ne" ? "गुनासो पोर्टल (Gunaso)" : "Gunaso / Grievances",
                desc:
                  lang === "ne"
                    ? "कार्यालय उजुरी र टिकट ट्र्याक"
                    : "Report delays & track tickets",
                image: "/images/util-grievance.webp",
                Icon: MessageSquareWarning,
                bg: "bg-red-50",
                fg: "text-red-700",
              },
              {
                href: `/${lang}/notices`,
                title: lang === "ne" ? "सूचना र लोक सेवा" : "Notices & Lok Sewa",
                desc:
                  lang === "ne"
                    ? "विज्ञापन, परीक्षा र नीति सूचना"
                    : "Vacancies, exams & bulletins",
                image: "/images/util-notices.webp",
                Icon: BellRing,
                bg: "bg-blue-50",
                fg: "text-[#104e9e]",
              },
              {
                href: `/${lang}/reminders`,
                title: lang === "ne" ? "कागजात म्याद ट्र्याकर" : "Expiry Reminders",
                desc:
                  lang === "ne"
                    ? "राहदानी, लाइसेन्स र कर म्याद"
                    : "Passport, licence & bluebook",
                image: "/images/util-reminders.webp",
                Icon: CalendarClock,
                bg: "bg-amber-50",
                fg: "text-amber-700",
              },
              {
                href: `/${lang}/date-converter`,
                title: lang === "ne" ? "वि.सं. ↔ ई.सं. मिति" : "B.S. ↔ A.D. Converter",
                desc:
                  lang === "ne"
                    ? "नेपाली मिति र उमेर गणक"
                    : "Nepali date & age calculator",
                image: "/images/util-calendar.webp",
                Icon: ArrowLeftRight,
                bg: "bg-emerald-50",
                fg: "text-emerald-700",
              },
              {
                href: `/${lang}/tax-calculator`,
                title: lang === "ne" ? "नेपाल आयकर गणक" : "Income Tax & TDS",
                desc:
                  lang === "ne"
                    ? "आ.व. २०८२/८३ स्ल्याब र TDS"
                    : "FY 2082/83 slabs & SSF",
                image: "/images/util-tax.webp",
                Icon: Banknote,
                bg: "bg-purple-50",
                fg: "text-purple-700",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-5 shadow-sm hover:border-[#104e9e] hover:shadow-lg transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-900/55 to-slate-900/20"
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.fg} shadow-2xs`}
                  >
                    <item.Icon className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-white/80 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="relative z-10 mt-10 space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-amber-200 leading-snug drop-shadow-xs">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-100 line-clamp-2 drop-shadow-xs">
                    {item.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <VerifiedBadge lang={lang} />
      </div>
      <Footer lang={lang} />
    </>
  );
}
