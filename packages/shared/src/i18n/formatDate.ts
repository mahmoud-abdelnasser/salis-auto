import type { Lang } from "../money/money";
import { localizeDigits, type Numerals } from "../money/money";

export interface FormatDateOptions {
  lang: Lang;
  numerals?: Numerals;
}

/**
 * Formats an ISO timestamp in Asia/Riyadh time, Gregorian calendar.
 * Arabic uses `ar-SA-u-ca-gregory` because plain `ar-SA` defaults to the
 * Islamic (Umm al-Qura) calendar, which would not match the seed dates.
 */
export function formatDate(isoDate: string, options: FormatDateOptions): string {
  // Force Western digits from Intl itself (-nu-latn); localizeDigits below
  // switches to Arabic-Indic when requested, independent of locale defaults.
  const locale = options.lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-SA-u-nu-latn";
  const date = new Date(isoDate);
  const formatted = new Intl.DateTimeFormat(locale, {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  return localizeDigits(formatted, options.numerals ?? "latn");
}
