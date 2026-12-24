import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Landmark,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types/api";

const GOV_LINKS = [
  {
    en: "Office of the Company Registrar (OCR)",
    ne: "कम्पनी रजिष्ट्रारको कार्यालय (OCR)",
    url: "https://ocr.gov.np/",
  },
  {
    en: "Department of Passports (eMRTDs)",
    ne: "राहदानी विभाग (e-Passport)",
    url: "https://nepalpassport.gov.np/",
  },
  {
    en: "Dept. of Transport Management (DoTM)",
    ne: "यातायात व्यवस्था विभाग (DoTM)",
    url: "https://dotm.gov.np/",
  },
  {
    en: "DoNIDCR (National ID & Civil Reg.)",
    ne: "राष्ट्रिय परिचयपत्र तथा पञ्जीकरण विभाग",
    url: "https://donidcr.gov.np/",
  },
  {
    en: "Nagarik App Official Portal",
    ne: "नागरिक एप आधिकारिक पोर्टल",
    url: "https://nagarikapp.gov.np/",
  },
  {
    en: "Dept. of Land Management (DoLMA)",
    ne: "भूमि व्यवस्थापन तथा अभिलेख विभाग (मालपोत)",
    url: "https://dolma.gov.np/",
  },
];

const PRIORITY_LINKS = [
  {
    slug: "e-passport-renewal",
    en: "e-Passport Renewal",
    ne: "ई-राहदानी नवीकरण",
  },
  {
    slug: "national-id-nid",
    en: "National ID (NID) Enrollment",
    ne: "राष्ट्रिय परिचयपत्र दर्ता",
  },
  {
    slug: "bike-ownership-transfer",
    en: "Bike Ownership Transfer (Namansari)",
    ne: "मोटरसाइकल नामसारी (ब्लुबुक)",
  },
  {
    slug: "pvt-company-registration",
    en: "Company Registration (OCR + PAN)",
    ne: "कम्पनी दर्ता (OCR + PAN)",
  },
  {
    slug: "land-ownership-transfer",
    en: "Land Transfer (Jagga Pass)",
    ne: "जग्गा पास (मालपोत)",
  },
  {
    slug: "birth-registration",
    en: "Birth Registration (Janma Darta)",
    ne: "जन्म दर्ता (वडा कार्यालय)",
  },
];

export function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const isNe = lang === "ne";

  return (
    <footer className="no-print mt-auto bg-[#0f295c] text-slate-200 border-t-4 border-[#b91c1c]">
      {/* Main Multi-Column Government Portal Footer */}
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          {/* Column 1: Portal Identity, Disclaimer & Standard Office Hours */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#b91c1c] text-white border border-white/20 shadow-xs">
                <Landmark className="h-5 w-5" />
              </span>
              <div>
                <div className="font-bold text-white text-base">
                  {isNe ? "सरकारी साथी" : "Sarkari Sathi"}
                </div>
                <div className="text-xs text-blue-200">{t.tagline}</div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{t.disclaimer}</p>

            {/* Standard Nepal Government Office Hours */}
            <div className="rounded-xl border border-white/15 bg-white/5 p-3.5 space-y-1.5 text-xs">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {isNe ? "नेपाल सरकारी कार्यालय समय" : "Standard Gov Office Hours"}
                </span>
              </div>
              <div className="flex justify-between text-slate-200">
                <span>{isNe ? "आइतबार – बिहीबार:" : "Sun – Thu:"}</span>
                <span className="font-semibold">
                  {isNe ? "१०:०० – ५:०० बजे" : "10:00 AM – 5:00 PM"}
                </span>
              </div>
              <div className="flex justify-between text-slate-200">
                <span>{isNe ? "शुक्रबार (आधा दिन):" : "Friday (Half-Day):"}</span>
                <span className="font-semibold text-amber-200">
                  {isNe ? "१०:०० – ३:०० बजे" : "10:00 AM – 3:00 PM"}
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isNe
                  ? "७ प्रदेश • ७७ जिल्ला • ७५२ पालिका"
                  : "7 Provinces • 77 Districts • 752 Palikas"}
              </span>
            </div>
          </div>

          {/* Column 2: Official .gov.np Portals */}
          <div className="space-y-3">
            <h3 className="font-bold text-white uppercase tracking-wider text-xs border-b border-white/15 pb-2">
              {isNe
                ? "आधिकारिक सरकारी पोर्टलहरू (.gov.np)"
                : "Official Government Portals (.gov.np)"}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {GOV_LINKS.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-100 hover:text-white hover:underline"
                  >
                    <span>{isNe ? link.ne : link.en}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Priority Citizen Services */}
          <div className="space-y-3">
            <h3 className="font-bold text-white uppercase tracking-wider text-xs border-b border-white/15 pb-2">
              {t.home.topProcedures}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-blue-100">
              {PRIORITY_LINKS.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${lang}/procedures/${item.slug}`}
                    className="hover:text-white hover:underline"
                  >
                    {isNe ? item.ne : item.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Civic Tools & Citizen Helplines */}
          <div className="space-y-4">
            <div className="space-y-3">
              <h3 className="font-bold text-white uppercase tracking-wider text-xs border-b border-white/15 pb-2">
                {t.home.quickTools}
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-blue-100">
                <li>
                  <Link href={`/${lang}/nibedan`} className="hover:text-white hover:underline">
                    {t.nav.nibedan}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/offices`} className="hover:text-white hover:underline">
                    {isNe
                      ? "कार्यालय र झ्याल (फाँट) निर्देशिका"
                      : "Government Offices & Windows"}
                  </Link>
                </li>
                <li>
                  <Link
                    href={`/${lang}/troubleshooter`}
                    className="hover:text-white hover:underline"
                  >
                    {t.nav.troubleshooter}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/audit`} className="hover:text-white hover:underline">
                    {t.nav.audit}
                  </Link>
                </li>
                <li>
                  <Link href={`/${lang}/agents`} className="hover:text-white hover:underline">
                    {t.nav.agents}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Citizen Helplines */}
            <div className="rounded-xl border border-white/15 bg-white/5 p-3.5 space-y-1.5 text-xs">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5" />
                <span>{isNe ? "आकस्मिक तथा नागरिक हेल्पलाइन" : "Citizen Helplines"}</span>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-200">
                <span>{isNe ? "हेलो सरकार: ११११" : "Hello Sarkar: 1111"}</span>
                <span>•</span>
                <span>{isNe ? "प्रहरी: १००" : "Police: 100"}</span>
                <span>•</span>
                <span>{isNe ? "ट्राफिक: १०३" : "Traffic: 103"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Official Legal & Language Bar */}
      <div className="bg-[#0a1d42] border-t border-white/10">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <span>
            {isNe
              ? "© २०२६ सरकारी साथी — स्वतन्त्र नागरिक-प्रविधि प्लेटफर्म। सर्वाधिकार सुरक्षित।"
              : "© 2026 Sarkari Sathi — Independent Civic-Tech Platform. All rights reserved."}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-slate-400">
              {isNe ? "भाषा परिवर्तन:" : "Language:"}
            </span>
            <Link
              href="/en"
              className={`rounded px-2 py-0.5 font-semibold ${
                !isNe ? "bg-white/15 text-white" : "text-blue-200 hover:text-white"
              }`}
            >
              English
            </Link>
            <Link
              href="/ne"
              className={`font-nepali rounded px-2 py-0.5 font-semibold ${
                isNe ? "bg-white/15 text-white" : "text-blue-200 hover:text-white"
              }`}
            >
              नेपाली
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
