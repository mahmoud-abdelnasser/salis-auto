import { useTranslation } from "react-i18next";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchInput({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="relative px-4 py-2">
      <input
        type="search"
        dir="auto"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("list.searchPlaceholder")}
        aria-label={t("list.searchPlaceholder")}
        className="w-full rounded border border-slate-300 bg-white px-3 py-2 ps-3 pe-9 text-start focus-visible:outline-2 focus-visible:outline-accent"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("list.clearSearch")}
          className="absolute end-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
        >
          ×
        </button>
      )}
    </div>
  );
}
