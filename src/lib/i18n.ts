import type { Lang } from "@/types/api";

export const LOCALES: Lang[] = ["en", "ne"];

export function isValidLang(value: string): value is Lang {
  return value === "en" || value === "ne";
}

export const dict = {
  en: {
    brand: "Sarkari Sathi",
    tagline: "Civic & Sarkari Kaam Navigator",
    nav: {
      home: "Home",
      procedures: "Procedures",
      nibedan: "Nibedan Studio",
      offices: "Offices",
      troubleshooter: "Portal Fixer",
      audit: "Doc Audit",
      agents: "Agents",
    },
    disclaimer:
      "Independent civic-tech companion — not an official Government of Nepal portal. Always confirm final notices on official .gov.np websites.",
    verifiedLabel: "Last Verified",
    officialPortal: "Official Portal",
    home: {
      heroTitle: "Navigate Nepal's Government Paperwork Without Confusion",
      heroSub:
        "Interactive ward-level checklists, auto-filled Nepali nibedan letters, live office queue alerts, and pre-visit document audits.",
      searchPlaceholder: "Search e.g. e-Passport, Bluebook, NID, Jagga Pass...",
      searchButton: "Search",
      topProcedures: "Priority Procedures",
      viewAll: "View all procedures",
      quickTools: "Quick Civic Tools",
      savedTitle: "Your Saved Checklists (Offline Ready)",
      savedEmpty: "Open any procedure wizard to save a checklist for offline use inside offices.",
    },
    wizard: {
      title: "Interactive Procedure & Fee Wizard",
      locationStep: "1. Select Your Location",
      province: "Province",
      district: "District",
      municipality: "Municipality / Rural Municipality",
      ward: "Ward (Optional)",
      selectOption: "Select...",
      questionsStep: "2. Answer Situational Questions",
      noQuestions: "No extra branching questions for this procedure.",
      checklistTitle: "Required Document Checklist",
      viewSample: "View Sample",
      mandatory: "Mandatory",
      optional: "Optional",
      feeTitle: "Transparent Fee Breakdown",
      officialGovFee: "Official Government Revenue",
      baseFee: "Base Gov Fee",
      locationAdj: "Location Adjustment",
      conditionalPenalty: "Conditional Surcharge / Penalty",
      totalGovFee: "Total Official Gov Fee (Pay at Office/Bank)",
      optionalServiceFee: "Optional Sarkari Sathi Pre-Visit Audit",
      estimatedTime: "Estimated Processing Time",
      days: "working day(s)",
      bookAudit: "Book Pre-Visit Document Audit",
      savedNotice: "Progress saved offline in your browser",
      syncing: "Syncing to account...",
    },
    nibedan: {
      title: "Auto-Fill Nepali Nibedan Studio",
      subtitle:
        "Enter your details once to generate a print-ready Devanagari application letter (निबेदन) — no external typist needed.",
      printBtn: "Print / Save as PDF",
    },
    offices: {
      title: "Physical Office Radar & Live Crowd Feed",
      phatGuide: "Counter (Phat) Walkthrough",
      hours: "Operating Hours",
      fridayNotice: "Friday Half-Day: Typically closes at 3:00 PM (15:00)",
      liveFeed: "Live Citizen Check-Ins (Last 6 Hours)",
      postCheckIn: "Post Live Update",
      commentPlaceholder: "Optional note (e.g. Token stopped at 12:30 PM, photocopy shop open)",
      submitCheckIn: "Submit Update",
    },
    auth: {
      signIn: "Sign In",
      signOut: "Sign Out",
      register: "Create Account",
      username: "Username",
      email: "Email (optional)",
      password: "Password",
    },
  },
  ne: {
    brand: "सरकारी साथी",
    tagline: "नागरिक तथा सरकारी काम मार्गदर्शक",
    nav: {
      home: "गृहपृष्ठ",
      procedures: "सेवाहरू",
      nibedan: "निबेदन स्टुडियो",
      offices: "कार्यालयहरू",
      troubleshooter: "पोर्टल समस्या",
      audit: "कागजात जाँच",
      agents: "एजेन्ट सेवा",
    },
    disclaimer:
      "यो स्वतन्त्र नागरिक-प्रविधि सहयोगी प्लेटफर्म हो — नेपाल सरकारको आधिकारिक पोर्टल होइन। अन्तिम सूचना आधिकारिक .gov.np वेबसाइटमा जाँच गर्नुहोस्।",
    verifiedLabel: "अन्तिम प्रमाणित मिति",
    officialPortal: "आधिकारिक पोर्टल",
    home: {
      heroTitle: "नेपालको सरकारी कागजी प्रक्रिया सजिलै पूरा गर्नुहोस्",
      heroSub:
        "वडा-स्तरको चेकलिस्ट, स्वचालित नेपाली निबेदन, कार्यालयको लाइभ भीड जानकारी, र पूर्व-कागजात जाँच सेवा।",
      searchPlaceholder: "खोज्नुहोस्: राहदानी, ब्लुबुक, राष्ट्रिय परिचयपत्र...",
      searchButton: "खोज्नुहोस्",
      topProcedures: "प्रमुख सरकारी सेवाहरू",
      viewAll: "सबै सेवा हेर्नुहोस्",
      quickTools: "छिटो नागरिक उपकरणहरू",
      savedTitle: "तपाईंको सुरक्षित चेकलिस्ट (अफलाइन उपलब्ध)",
      savedEmpty: "कार्यालयभित्र अफलाइन प्रयोग गर्न कुनै सेवाको चेकलिस्ट खोल्नुहोस्।",
    },
    wizard: {
      title: "अन्तरक्रियात्मक सेवा र शुल्क विज्ञ",
      locationStep: "१. तपाईंको स्थान छान्नुहोस्",
      province: "प्रदेश",
      district: "जिल्ला",
      municipality: "नगरपालिका / गाउँपालिका",
      ward: "वडा नं. (ऐच्छिक)",
      selectOption: "छान्नुहोस्...",
      questionsStep: "२. अवस्थासम्बन्धी प्रश्नहरू",
      noQuestions: "यस सेवाको लागि थप प्रश्नहरू छैनन्।",
      checklistTitle: "आवश्यक कागजातहरूको सूची",
      viewSample: "नमुना हेर्नुहोस्",
      mandatory: "अनिवार्य",
      optional: "ऐच्छिक",
      feeTitle: "पारदर्शी शुल्क विवरण",
      officialGovFee: "आधिकारिक सरकारी राजस्व",
      baseFee: "आधारभूत सरकारी शुल्क",
      locationAdj: "स्थान अनुसार समायोजन",
      conditionalPenalty: "सर्त/जरिवाना शुल्क",
      totalGovFee: "कुल सरकारी राजस्व (कार्यालय/बैंकमा तिर्ने)",
      optionalServiceFee: "ऐच्छिक सरकारी साथी पूर्व-जाँच शुल्क",
      estimatedTime: "अनुमानित समय",
      days: "कार्य दिन",
      bookAudit: "पूर्व-कागजात जाँच बुक गर्नुहोस्",
      savedNotice: "चेकलिस्ट ब्राउजरमा अफलाइन सुरक्षित छ",
      syncing: "खातामा सिङ्क हुँदैछ...",
    },
    nibedan: {
      title: "स्वचालित नेपाली निबेदन स्टुडियो",
      subtitle:
        "आफ्नो विवरण एकपटक भर्नुहोस् र तुरुन्तै प्रिन्ट गर्न मिल्ने नेपाली निबेदन तयार गर्नुहोस्।",
      printBtn: "प्रिन्ट / PDF सेभ गर्नुहोस्",
    },
    offices: {
      title: "कार्यालय नक्सा र लाइभ भीड जानकारी",
      phatGuide: "काउन्टर (फाँट) मार्गदर्शन",
      hours: "कार्यालय समय",
      fridayNotice: "शुक्रबार आधा दिन: सामान्यतया दिउँसो ३:०० बजे बन्द हुन्छ",
      liveFeed: "पछिल्लो ६ घण्टाको लाइभ अपडेट",
      postCheckIn: "लाइभ स्थिति पठाउनुहोस्",
      commentPlaceholder: "थप जानकारी (जस्तै: टोकन १२:३० मा सकियो)",
      submitCheckIn: "अपडेट पठाउनुहोस्",
    },
    auth: {
      signIn: "लग-इन",
      signOut: "लग-आउट",
      register: "खाता खोल्नुहोस्",
      username: "प्रयोगकर्ता नाम",
      email: "इमेल (ऐच्छिक)",
      password: "पासवर्ड",
    },
  },
} as const;

export function getDict(lang: Lang) {
  return dict[lang] ?? dict.en;
}
