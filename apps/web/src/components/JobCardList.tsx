import type { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import type { JobCard } from "@salis-auto/shared";
import { computeTotals } from "@salis-auto/shared";
import { useFormatters } from "../hooks/useFormatters";
import { useLanguageStore } from "../store/uiStore";
import { STAGE_BADGE_CLASSES } from "../stageColors";
import { Bdi } from "./Bdi";

interface Props {
  cards: JobCard[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function Row({
  card,
  selected,
  onSelect,
  onKeyDown,
}: {
  card: JobCard;
  selected: boolean;
  onSelect: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
}) {
  const { t } = useTranslation();
  const { money, digits } = useFormatters();
  const lang = useLanguageStore((s) => s.lang);
  const total = computeTotals(card.lines).total;
  const customerName = lang === "ar" ? card.customer.nameAr : card.customer.nameEn;

  return (
    <tr
      role="row"
      tabIndex={selected ? 0 : -1}
      data-row-id={card.id}
      aria-selected={selected}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
        onKeyDown(e);
      }}
      className={`cursor-pointer border-b border-slate-200 focus-visible:outline-2 focus-visible:outline-accent ${
        selected ? "bg-brand/10" : "hover:bg-slate-50"
      }`}
    >
      <td className="px-3 py-2">
        <Bdi>{digits(card.jobNumber)}</Bdi>
      </td>
      <td className="px-3 py-2">
        <Bdi>{digits(card.plate)}</Bdi>
      </td>
      <td className="px-3 py-2">
        <Bdi>
          {card.car.make} {card.car.model} {digits(String(card.car.year))}
        </Bdi>
      </td>
      <td className="px-3 py-2">{customerName}</td>
      <td className="px-3 py-2">
        <span className={`rounded px-2 py-0.5 text-xs font-medium ${STAGE_BADGE_CLASSES[card.stage]}`}>
          {t(`stages.${card.stage}`)}
        </span>
      </td>
      <td className="px-3 py-2">{card.technician}</td>
      <td className="px-3 py-2 text-end tabular-nums">{money(total)}</td>
    </tr>
  );
}

export function JobCardList({ cards, selectedId, onSelect }: Props) {
  const { t } = useTranslation();

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const currentIndex = cards.findIndex((c) => c.id === selectedId);
    const delta = e.key === "ArrowDown" ? 1 : -1;
    const nextIndex = ((currentIndex === -1 ? 0 : currentIndex) + delta + cards.length) % cards.length;
    const next = cards[nextIndex];
    if (next) {
      onSelect(next.id);
      document.querySelector<HTMLElement>(`[data-row-id="${next.id}"]`)?.focus();
    }
  }

  return (
    <div className="overflow-auto">
      <table className="w-full table-auto text-start text-sm">
        <thead className="sticky top-0 bg-slate-100 text-start text-xs font-semibold uppercase text-slate-600">
          <tr>
            <th className="px-3 py-2 text-start">{t("list.columns.jobNumber")}</th>
            <th className="px-3 py-2 text-start">{t("list.columns.plate")}</th>
            <th className="px-3 py-2 text-start">{t("list.columns.car")}</th>
            <th className="px-3 py-2 text-start">{t("list.columns.customer")}</th>
            <th className="px-3 py-2 text-start">{t("list.columns.stage")}</th>
            <th className="px-3 py-2 text-start">{t("list.columns.technician")}</th>
            <th className="px-3 py-2 text-end">{t("list.columns.total")}</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card) => (
            <Row
              key={card.id}
              card={card}
              selected={card.id === selectedId}
              onSelect={() => onSelect(card.id)}
              onKeyDown={handleKeyDown}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function JobCardListSkeleton() {
  return (
    <div className="space-y-2 p-4" aria-busy="true" aria-live="polite">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded bg-slate-200" />
      ))}
    </div>
  );
}
