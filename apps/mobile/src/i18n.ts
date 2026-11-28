import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import ar from "@salis-auto/shared/i18n/ar.json";
import en from "@salis-auto/shared/i18n/en.json";

void i18next.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: "ar",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18next;
