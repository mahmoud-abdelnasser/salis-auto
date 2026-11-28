import { useTranslation } from "react-i18next";
import { useDigitsStore, useLanguageStore } from "../store/uiStore";

export function TopBar() {
  const { t } = useTranslation();
  const toggleLang = useLanguageStore((s) => s.toggleLang);
  const numerals = useDigitsStore((s) => s.numerals);
  const toggleNumerals = useDigitsStore((s) => s.toggleNumerals);

  return (
    <header className="flex items-center justify-between gap-4 bg-navy px-4 py-3 text-white">
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold">{t("app.name")}</span>
        <span className="hidden text-sm text-white/70 sm:inline">{t("app.workshop")}</span>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleNumerals}
          className="rounded border border-white/30 px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-accent"
          aria-pressed={numerals === "arab"}
        >
          {numerals === "arab" ? "١٢٣" : "123"}
        </button>
        <button
          type="button"
          onClick={toggleLang}
          className="rounded border border-white/30 px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-accent"
        >
          {t("toolbar.languageToggle")}
        </button>
      </div>
    </header>
  );
}
