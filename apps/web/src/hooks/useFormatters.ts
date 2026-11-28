import { useMemo } from "react";
import { formatDate, formatMoney, localizeDigits } from "@salis-auto/shared";
import { useDigitsStore, useLanguageStore } from "../store/uiStore";

export function useFormatters() {
  const lang = useLanguageStore((s) => s.lang);
  const numerals = useDigitsStore((s) => s.numerals);

  return useMemo(
    () => ({
      lang,
      numerals,
      money: (halalas: number) => formatMoney(halalas, { lang, numerals }),
      date: (iso: string) => formatDate(iso, { lang, numerals }),
      digits: (text: string) => localizeDigits(text, numerals),
    }),
    [lang, numerals],
  );
}
