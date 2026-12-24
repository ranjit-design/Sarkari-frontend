import {
  BookOpen,
  Briefcase,
  Building2,
  Car,
  GraduationCap,
  Landmark,
  Receipt,
  Shield,
  ShieldCheck,
} from "lucide-react";
import type { OfficeType } from "@/types/api";

export interface OfficeTheme {
  border: string;
  gradient: string;
  badgeBg: string;
  badgeText: string;
  headingText: string;
  ctaText: string;
  headerBg: string;
  Icon: typeof Building2;
}

const BY_TYPE: Record<OfficeType, OfficeTheme> = {
  CDO: {
    border: "border-t-4 border-t-red-700 hover:border-red-700",
    gradient: "bg-gradient-to-b from-red-50/70 via-white to-white",
    badgeBg: "bg-red-100/90 border-red-200",
    badgeText: "text-red-800",
    headingText: "text-red-950 group-hover:text-red-700",
    ctaText: "text-red-700",
    headerBg: "bg-red-700",
    Icon: Shield,
  },
  MALPOT: {
    border: "border-t-4 border-t-emerald-700 hover:border-emerald-700",
    gradient: "bg-gradient-to-b from-emerald-50/70 via-white to-white",
    badgeBg: "bg-emerald-100/90 border-emerald-200",
    badgeText: "text-emerald-800",
    headingText: "text-emerald-950 group-hover:text-emerald-700",
    ctaText: "text-emerald-700",
    headerBg: "bg-emerald-700",
    Icon: Landmark,
  },
  YATAYAT: {
    border: "border-t-4 border-t-sky-600 hover:border-sky-600",
    gradient: "bg-gradient-to-b from-sky-50/70 via-white to-white",
    badgeBg: "bg-sky-100/90 border-sky-200",
    badgeText: "text-sky-800",
    headingText: "text-sky-950 group-hover:text-sky-700",
    ctaText: "text-sky-700",
    headerBg: "bg-sky-700",
    Icon: Car,
  },
  WARD: {
    border: "border-t-4 border-t-[#1d4382] hover:border-[#1d4382]",
    gradient: "bg-gradient-to-b from-[#eff4ff]/80 via-white to-white",
    badgeBg: "bg-blue-100/90 border-blue-200",
    badgeText: "text-[#1d4382]",
    headingText: "text-[#0f295c] group-hover:text-[#1d4382]",
    ctaText: "text-[#1d4382]",
    headerBg: "bg-[#1d4382]",
    Icon: Building2,
  },
  OCR: {
    border: "border-t-4 border-t-indigo-700 hover:border-indigo-700",
    gradient: "bg-gradient-to-b from-indigo-50/70 via-white to-white",
    badgeBg: "bg-indigo-100/90 border-indigo-200",
    badgeText: "text-indigo-800",
    headingText: "text-indigo-950 group-hover:text-indigo-700",
    ctaText: "text-indigo-700",
    headerBg: "bg-indigo-700",
    Icon: Briefcase,
  },
  PASSPORT: {
    border: "border-t-4 border-t-rose-700 hover:border-rose-700",
    gradient: "bg-gradient-to-b from-rose-50/70 via-white to-white",
    badgeBg: "bg-rose-100/90 border-rose-200",
    badgeText: "text-rose-800",
    headingText: "text-rose-950 group-hover:text-rose-700",
    ctaText: "text-rose-700",
    headerBg: "bg-rose-700",
    Icon: BookOpen,
  },
  EDUCATION: {
    border: "border-t-4 border-t-violet-700 hover:border-violet-700",
    gradient: "bg-gradient-to-b from-violet-50/70 via-white to-white",
    badgeBg: "bg-violet-100/90 border-violet-200",
    badgeText: "text-violet-800",
    headingText: "text-violet-950 group-hover:text-violet-700",
    ctaText: "text-violet-700",
    headerBg: "bg-violet-700",
    Icon: GraduationCap,
  },
  POLICE: {
    border: "border-t-4 border-t-amber-600 hover:border-amber-600",
    gradient: "bg-gradient-to-b from-amber-50/70 via-white to-white",
    badgeBg: "bg-amber-100/90 border-amber-200",
    badgeText: "text-amber-800",
    headingText: "text-amber-950 group-hover:text-amber-700",
    ctaText: "text-amber-700",
    headerBg: "bg-amber-700",
    Icon: ShieldCheck,
  },
  TAX: {
    border: "border-t-4 border-t-teal-700 hover:border-teal-700",
    gradient: "bg-gradient-to-b from-teal-50/70 via-white to-white",
    badgeBg: "bg-teal-100/90 border-teal-200",
    badgeText: "text-teal-800",
    headingText: "text-teal-950 group-hover:text-teal-700",
    ctaText: "text-teal-700",
    headerBg: "bg-teal-700",
    Icon: Receipt,
  },
  OTHER: {
    border: "border-t-4 border-t-slate-700 hover:border-slate-700",
    gradient: "bg-gradient-to-b from-slate-100/70 via-white to-white",
    badgeBg: "bg-slate-200/80 border-slate-300",
    badgeText: "text-slate-800",
    headingText: "text-slate-900 group-hover:text-slate-700",
    ctaText: "text-slate-700",
    headerBg: "bg-slate-700",
    Icon: Building2,
  },
};

const PALETTE_CYCLE: OfficeTheme[] = [
  BY_TYPE.WARD,
  BY_TYPE.MALPOT,
  BY_TYPE.CDO,
  BY_TYPE.YATAYAT,
  BY_TYPE.EDUCATION,
  BY_TYPE.TAX,
  BY_TYPE.POLICE,
  BY_TYPE.OCR,
  BY_TYPE.PASSPORT,
];

/**
 * Returns a distinct color & icon theme for each office.
 * When `index` is provided and many cards share the same type (e.g. 752 Ward offices),
 * it cycles through the palette so adjacent cards look visually distinct from each other.
 */
export function getOfficeTheme(officeType: OfficeType, index?: number): OfficeTheme {
  if (officeType === "WARD" && typeof index === "number") {
    return {
      ...PALETTE_CYCLE[index % PALETTE_CYCLE.length],
      Icon: Building2,
    };
  }
  return BY_TYPE[officeType] ?? BY_TYPE.OTHER;
}
