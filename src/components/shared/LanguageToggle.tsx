"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import type { Lang } from "@/types/api";

export function LanguageToggle({ lang }: { lang: Lang }) {
  const pathname = usePathname() || `/${lang}`;
  const router = useRouter();
  const setLang = useAppStore((s) => s.setLang);

  const switchTo = (target: Lang) => {
    if (target === lang) return;
    setLang(target);
    const segments = pathname.split("/");
    if (segments[1] === "en" || segments[1] === "ne") {
      segments[1] = target;
      router.push(segments.join("/") || `/${target}`);
    } else {
      router.push(`/${target}${pathname}`);
    }
  };

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs sm:text-sm font-semibold"
    >
      <button
        type="button"
        onClick={() => switchTo("en")}
        className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
          lang === "en"
            ? "bg-white text-[#1d4382] shadow-xs"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchTo("ne")}
        className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
          lang === "ne"
            ? "bg-white text-[#1d4382] shadow-xs"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        नेपाली
      </button>
    </div>
  );
}
