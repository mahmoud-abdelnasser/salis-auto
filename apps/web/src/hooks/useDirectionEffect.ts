import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLanguageStore } from "../store/uiStore";

/** Keeps `<html lang>`, `<html dir>` and i18next in sync with the language store. */
export function useDirectionEffect(): void {
  const lang = useLanguageStore((s) => s.lang);
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    void i18n.changeLanguage(lang);
  }, [lang, i18n]);
}
