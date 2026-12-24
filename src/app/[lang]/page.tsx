import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  FileText,
  MapPin,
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

        <VerifiedBadge lang={lang} />
      </div>
      <Footer lang={lang} />
    </>
  );
}
