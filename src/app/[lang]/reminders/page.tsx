import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import type { Lang } from "@/types/api";
import { DocumentRemindersPanel } from "@/components/citizen/DocumentRemindersPanel";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";

export const metadata: Metadata = {
  title: "Document Expiry & Renewal Reminders",
  description:
    "Track Passport, Driving Licence, Bluebook Tax, Insurance, and Ward Sifaris expiry dates with advance reminders.",
};

export default async function RemindersPage({ params }: PageProps<"/[lang]/reminders">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <CalendarClock className="h-7 w-7 text-[#104e9e]" />
          <span>
            {lang === "ne"
              ? "कागजात म्याद र नवीकरण रिमाइन्डर"
              : "Document Expiry & Renewal Tracker"}
          </span>
        </h1>
        <p className="text-base text-slate-600 mt-1">
          {lang === "ne"
            ? "राहदानी, लाइसेन्स, ब्लुबुक कर र वडा सिफारिसको म्याद सकिनुअघि नै सूचना पाउनुहोस्।"
            : "Never miss a renewal deadline or pay late Yatayat fines — track all your personal document dates."}
        </p>
      </div>
      <DocumentRemindersPanel lang={lang} />
      <VerifiedBadge lang={lang} />
    </div>
  );
}
