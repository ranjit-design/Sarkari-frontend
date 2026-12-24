import type { Metadata } from "next";
import type { Lang } from "@/types/api";
import { OfficesDirectory } from "@/components/offices/OfficesDirectory";

export const metadata: Metadata = {
  title: "Government Offices & Counter Windows Directory",
  description:
    "Browse CDO, Malpot, Yatayat, OCR, Passport, and Municipal/Ward offices across all 7 Provinces and 77 Districts of Nepal.",
};

export default async function OfficesDirectoryPage({
  params,
}: PageProps<"/[lang]/offices">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {lang === "ne"
            ? "नेपालका सरकारी कार्यालय र झ्याल (फाँट) निर्देशिका"
            : "Government Offices & Counter Windows Directory"}
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "७ प्रदेश, ७७ जिल्ला र ७५२ पालिकाका सरकारी कार्यालयहरूको झ्याल (फाँट) र लाइभ स्थिति।"
            : "Explore CDO, Malpot, Yatayat, OCR, Passport, and Municipal offices across all 7 Provinces and 77 Districts."}
        </p>
      </div>
      <OfficesDirectory lang={lang} />
    </div>
  );
}
