import type { OfficeType, ProcedureCategory } from "@/types/api";

export function getOfficeImage(officeType: OfficeType): string {
  switch (officeType) {
    case "PASSPORT":
      return "/images/office-passport.webp";
    case "YATAYAT":
      return "/images/office-yatayat.webp";
    case "WARD":
      return "/images/office-ward.webp";
    case "EDUCATION":
      return "/images/office-education.webp";
    case "CDO":
      return "/images/nepal-gov-hero.webp";
    case "OCR":
    case "MALPOT":
    case "TAX":
    case "POLICE":
    default:
      return "/images/office-admin.webp";
  }
}

export function getProcedureImage(
  category: ProcedureCategory,
  slug?: string,
): string {
  switch (slug) {
    case "e-passport-renewal":
      return "/images/proc-passport.webp";
    case "national-id-nid":
      return "/images/proc-nid.webp";
    case "bike-ownership-transfer":
      return "/images/proc-bluebook.webp";
    case "police-clearance-report":
      return "/images/proc-police.webp";
    case "moe-noc":
      return "/images/proc-noc.webp";
    case "pvt-company-registration":
      return "/images/proc-company.webp";
    case "birth-registration":
      return "/images/proc-birth.webp";
    case "land-ownership-transfer":
      return "/images/proc-land.webp";
  }

  switch (category) {
    case "PASSPORT":
      return "/images/proc-passport.webp";
    case "NID":
      return "/images/proc-nid.webp";
    case "TRANSPORT":
      return "/images/proc-bluebook.webp";
    case "POLICE":
      return "/images/proc-police.webp";
    case "EDUCATION":
      return "/images/proc-noc.webp";
    case "BUSINESS":
      return "/images/proc-company.webp";
    case "CIVIL_REGISTRATION":
      return "/images/proc-birth.webp";
    case "LAND":
      return "/images/proc-land.webp";
    default:
      return "/images/office-admin.webp";
  }
}
