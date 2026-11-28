import { formatDate, formatMoney, localizeDigits } from "@salis-auto/shared";
import type { Lang } from "./store/mobileStore";

// Mobile has no digits toggle (kept simple per the PRD); always Western digits.
const NUMERALS = "latn" as const;

export function getFormatters(lang: Lang) {
  return {
    money: (halalas: number) => formatMoney(halalas, { lang, numerals: NUMERALS }),
    date: (iso: string) => formatDate(iso, { lang, numerals: NUMERALS }),
    digits: (text: string) => localizeDigits(text, NUMERALS),
  };
}
