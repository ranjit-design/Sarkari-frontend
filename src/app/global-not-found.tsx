import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "404 — Page Not Found | Sarkari Sathi",
  description: "The requested Sarkari Sathi page could not be found.",
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={jakarta.className}>
      <body className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-red-700 uppercase tracking-wider">404</p>
          <h1 className="text-2xl font-bold mt-2">Page Not Found</h1>
          <p className="text-slate-600 text-sm mt-2">
            The guide or office page you requested does not exist.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/en"
              className="px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-medium hover:bg-red-800"
            >
              Go to English Home
            </Link>
            <Link
              href="/ne"
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              नेपाली गृहपृष्ठ
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
