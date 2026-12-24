/**
 * Lightweight Romanized-English to Devanagari (Nepali) transliterator.
 * Preserves existing Devanagari characters (\u0900-\u097F) and converts ASCII
 * Romanized Nepali as the user types.
 */

const DIGITS: Record<string, string> = {
  "0": "०",
  "1": "१",
  "2": "२",
  "3": "३",
  "4": "४",
  "5": "५",
  "6": "६",
  "7": "७",
  "8": "८",
  "9": "९",
};

// High-frequency Nepali names, districts, and civic words for exact phonetic spelling
const COMMON_WORDS: Record<string, string> = {
  ram: "राम",
  bahadur: "बहादुर",
  shrestha: "श्रेष्ठ",
  hari: "हरि",
  sita: "सीता",
  gita: "गीता",
  krishna: "कृष्ण",
  bishnu: "विष्णु",
  prasad: "प्रसाद",
  kumari: "कुमारी",
  devi: "देवी",
  ranjit: "रन्जित",
  chaudhary: "चौधरी",
  thapa: "थापा",
  magar: "मगर",
  tamang: "तामाङ",
  gurung: "गुरुङ",
  maharjan: "महर्जन",
  adhikari: "अधिकारी",
  karki: "कार्की",
  bhattarai: "भट्टराई",
  poudel: "पौडेल",
  subedi: "सुबेदी",
  nepal: "नेपाल",
  kathmandu: "काठमाडौं",
  lalitpur: "ललितपुर",
  bhaktapur: "भक्तपुर",
  pokhara: "पोखरा",
  biratnagar: "विराटनगर",
  bharatpur: "भरतपुर",
  birgunj: "वीरगञ्ज",
  baneshwor: "बानेश्वर",
  mahanagarpalika: "महानगरपालिका",
  nagarpalika: "नगरपालिका",
  gaupalika: "गाउँपालिका",
  wada: "वडा",
  ward: "वडा",
  jilla: "जिल्ला",
  pradesh: "प्रदेश",
  karyalaya: "कार्यालय",
  prashasan: "प्रशासन",
  sifaris: "सिफारिस",
  nagarikta: "नागरिकता",
  rahadani: "राहदानी",
  nibedan: "निबेदन",
  shree: "श्री",
  jyu: "ज्यू",
  adhyaksha: "अध्यक्ष",
  pramukh: "प्रमुख",
  mahodaya: "महोदय",
  bishaya: "विषय",
  miti: "मिति",
  thegana: "ठेगाना",
  naam: "नाम",
  babu: "बाबु",
  aama: "आमा",
  samsodhan: "संशोधन",
  pramanit: "प्रमाणित",
  nata: "नाता",
  darta: "दर्ता",
  navikaran: "नवीकरण",
};

const CONSONANTS: Array<[string, string]> = [
  ["ksh", "क्ष"],
  ["chh", "छ"],
  ["gy", "ज्ञ"],
  ["tr", "त्र"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["ng", "ङ"],
  ["ch", "च"],
  ["jh", "झ"],
  ["ny", "ञ"],
  ["Th", "ठ"],
  ["Dh", "ढ"],
  ["th", "थ"],
  ["dh", "ध"],
  ["ph", "फ"],
  ["bh", "भ"],
  ["sh", "श"],
  ["Sh", "ष"],
  ["k", "क"],
  ["g", "ग"],
  ["j", "ज"],
  ["T", "ट"],
  ["D", "ड"],
  ["N", "ण"],
  ["t", "त"],
  ["d", "द"],
  ["n", "न"],
  ["p", "प"],
  ["f", "फ"],
  ["b", "ब"],
  ["m", "म"],
  ["y", "य"],
  ["r", "र"],
  ["l", "ल"],
  ["v", "व"],
  ["w", "व"],
  ["s", "स"],
  ["h", "ह"],
  ["c", "क"],
  ["q", "क"],
  ["x", "क्स"],
  ["z", "ज"],
];

const VOWELS: Array<[string, string, string]> = [
  // [roman, standalone, matra]
  ["aa", "आ", "ा"],
  ["ai", "ऐ", "ै"],
  ["au", "औ", "ौ"],
  ["ou", "औ", "ौ"],
  ["ee", "ई", "ी"],
  ["ii", "ई", "ी"],
  ["oo", "ऊ", "ू"],
  ["uu", "ऊ", "ू"],
  ["ri", "ऋ", "ृ"],
  ["A", "आ", "ा"],
  ["I", "ई", "ी"],
  ["U", "ऊ", "ू"],
  ["a", "अ", ""],
  ["e", "ए", "े"],
  ["i", "इ", "ि"],
  ["o", "ओ", "ो"],
  ["u", "उ", "ु"],
];

function transliterateWord(word: string): string {
  // Already contains Devanagari or has no ASCII letters/digits -> keep as-is (except digits)
  if (/[\u0900-\u097F]/.test(word) && !/[A-Za-z]/.test(word)) {
    return word.replace(/[0-9]/g, (d) => DIGITS[d] ?? d);
  }

  const lower = word.toLowerCase();
  if (COMMON_WORDS[lower]) {
    return COMMON_WORDS[lower];
  }

  let out = "";
  let i = 0;
  while (i < word.length) {
    const rest = word.slice(i);

    // Digits
    if (DIGITS[word[i]]) {
      out += DIGITS[word[i]];
      i += 1;
      continue;
    }

    // Preserve existing Devanagari or punctuation
    if (!/[A-Za-z]/.test(word[i])) {
      out += word[i];
      i += 1;
      continue;
    }

    // Try consonant match
    const con = CONSONANTS.find(([rom]) => rest.startsWith(rom));
    if (con) {
      const [rom, dev] = con;
      out += dev;
      i += rom.length;

      // Check following vowel for matra
      const after = word.slice(i);
      const vow = VOWELS.find(([vRom]) => after.startsWith(vRom));
      if (vow) {
        out += vow[2];
        i += vow[0].length;
      } else if (i < word.length && /[A-Za-z]/.test(word[i])) {
        // Consonant cluster (halanta) when followed immediately by another consonant
        const nextCon = CONSONANTS.find(([cRom]) => word.slice(i).startsWith(cRom));
        if (nextCon && rom !== "n") {
          out += "्";
        } else if (rom === "n" && nextCon) {
          out += "्";
        }
      }
      continue;
    }

    // Standalone vowel
    const vow = VOWELS.find(([vRom]) => rest.startsWith(vRom));
    if (vow) {
      out += vow[1];
      i += vow[0].length;
      continue;
    }

    out += word[i];
    i += 1;
  }

  return out;
}

/**
 * Transliterates completed words (and digits) in an input string into Devanagari.
 * When `transliterateTrailing` is true, also converts the word currently being typed.
 */
export function toDevanagari(input: string, transliterateTrailing = true): string {
  const tokens = input.split(/(\s+)/);
  return tokens
    .map((tok, idx) => {
      if (!tok || /^\s+$/.test(tok)) return tok;
      const isLast = idx === tokens.length - 1;
      if (isLast && !transliterateTrailing) return tok;
      return transliterateWord(tok);
    })
    .join("");
}
