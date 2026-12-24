import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/types/api";
import { NibedanBuilder } from "@/components/nibedan/NibedanBuilder";

export const metadata: Metadata = {
  title: "Auto-Fill Nepali Nibedan Studio",
  description:
    "Generate print-ready Nepali Devanagari application letters (nibedan) for Ward, CDO, and Yatayat offices.",
};

export default async function NibedanPage({
  params,
}: PageProps<"/[lang]/nibedan">) {
  const { lang } = (await params) as { lang: Lang };
  const t = getDict(lang);

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div className="no-print">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.nibedan.title}</h1>
        <p className="text-base text-slate-600 mt-1">{t.nibedan.subtitle}</p>
      </div>
      <NibedanBuilder lang={lang} />
    </div>
  );
}
