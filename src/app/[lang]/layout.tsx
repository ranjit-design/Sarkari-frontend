import { Suspense } from "react";
import "../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import { isValidLang } from "@/lib/i18n";
import { Providers } from "@/components/shared/Providers";
import { Navbar } from "@/components/shared/Navbar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  display: "swap",
});

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ne" }];
}

export const metadata: Metadata = {
  title: {
    default: "Sarkari Sathi — Civic & Sarkari Kaam Navigator",
    template: "%s | Sarkari Sathi",
  },
  description:
    "Interactive ward-level checklists, auto-filled Nepali nibedan letters, live government office radar, and pre-visit document audits across Nepal.",
};

export default async function LangLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isValidLang(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${jakarta.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f5f7fb] text-slate-900">
        <Providers lang={lang}>
          <Suspense fallback={<header className="h-14 border-b border-slate-200 bg-white" />}>
            <Navbar lang={lang} />
          </Suspense>
          <main className="flex-1">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
