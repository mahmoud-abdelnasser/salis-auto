const ARABIC_INDIC_TO_WESTERN: Record<string, string> = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

const PERSIAN_TO_WESTERN: Record<string, string> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

const TATWEEL = "ـ";
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭ]/g;

/**
 * Normalizes Arabic/English search text so matching is tolerant of digit
 * systems, diacritics, tatweel and common letter-shape variants.
 */
export function normalizeSearchText(input: string): string {
  let text = input;
  text = text.replace(/[٠-٩]/g, (d) => ARABIC_INDIC_TO_WESTERN[d] ?? d);
  text = text.replace(/[۰-۹]/g, (d) => PERSIAN_TO_WESTERN[d] ?? d);
  text = text.replace(new RegExp(TATWEEL, "g"), "");
  text = text.replace(DIACRITICS, "");
  text = text.replace(/[أإآ]/g, "ا");
  text = text.replace(/ى/g, "ي");
  text = text.replace(/ة/g, "ه");
  text = text.toLowerCase();
  text = text.replace(/\s+/g, " ").trim();
  return text;
}

/** Same as normalizeSearchText but also strips all whitespace, for plate matching. */
export function normalizePlateText(input: string): string {
  return normalizeSearchText(input).replace(/\s+/g, "");
}
