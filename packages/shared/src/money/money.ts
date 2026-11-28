import type { ServiceLine } from "../domain/schemas";

export type Numerals = "latn" | "arab";
export type Lang = "ar" | "en";

const WESTERN_DIGITS = "0123456789";
const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function lineTotal(line: ServiceLine): number {
  return line.qty * line.unitPriceHalalas;
}

export function subtotal(lines: readonly ServiceLine[]): number {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

/** 15% VAT rounded half up using integer-only maths (no floats, no Intl). */
export function vat(subtotalHalalas: number): number {
  return Math.floor((subtotalHalalas * 15 + 50) / 100);
}

export function total(lines: readonly ServiceLine[]): number {
  const sub = subtotal(lines);
  return sub + vat(sub);
}

export interface Totals {
  subtotal: number;
  vat: number;
  total: number;
}

export function computeTotals(lines: readonly ServiceLine[]): Totals {
  const sub = subtotal(lines);
  const vatAmount = vat(sub);
  return { subtotal: sub, vat: vatAmount, total: sub + vatAmount };
}

/** Replaces Western digits in `text` with Arabic-Indic digits, or back, per `numerals`. */
export function localizeDigits(text: string, numerals: Numerals): string {
  if (numerals === "latn") return text;
  let result = "";
  for (const ch of text) {
    const index = WESTERN_DIGITS.indexOf(ch);
    result += index === -1 ? ch : ARABIC_INDIC_DIGITS[index];
  }
  return result;
}

function groupThousands(digits: string, separator: string): string {
  const groups: string[] = [];
  let remaining = digits;
  while (remaining.length > 3) {
    groups.unshift(remaining.slice(-3));
    remaining = remaining.slice(0, -3);
  }
  groups.unshift(remaining);
  return groups.join(separator);
}

export interface FormatMoneyOptions {
  lang: Lang;
  numerals?: Numerals;
}

/**
 * Formats halalas as a currency string without floats and without relying on
 * `Intl` currency/numbering-system support (Hermes on React Native has gaps there).
 */
export function formatMoney(halalas: number, options: FormatMoneyOptions): string {
  const numerals = options.numerals ?? "latn";
  const negative = halalas < 0;
  const abs = Math.abs(halalas);
  const riyals = Math.floor(abs / 100);
  const subunits = abs % 100;

  const groupSeparator = numerals === "arab" ? "٬" : ",";
  const decimalSeparator = numerals === "arab" ? "٫" : ".";

  const riyalsDigits = groupThousands(String(riyals), groupSeparator);
  const subunitsDigits = String(subunits).padStart(2, "0");

  const amount = localizeDigits(`${riyalsDigits}${decimalSeparator}${subunitsDigits}`, numerals);

  const signPrefix = negative ? "-" : "";
  const symbol = options.lang === "ar" ? "ر.س" : "SAR";

  if (options.lang === "ar") {
    return `${signPrefix}${amount} ${symbol}`;
  }
  return `${signPrefix}${symbol} ${amount}`;
}
