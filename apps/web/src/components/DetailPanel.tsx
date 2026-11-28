import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  computeTotals,
  jobCardDetailQuery,
  nextStage,
  type JobCard,
} from "@salis-auto/shared";
import { apiClient } from "../apiClient";
import { useFormatters } from "../hooks/useFormatters";
import { useLanguageStore } from "../store/uiStore";
import { useAdvanceMutation } from "../hooks/useAdvanceMutation";
import { STAGE_BADGE_CLASSES } from "../stageColors";
import { Bdi } from "./Bdi";

interface Props {
  cardId: string;
}

export function DetailPanelSkeleton() {
  const { t } = useTranslation();
  return (
    <div className="space-y-3 p-4" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("detail.loading")}</span>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-6 animate-pulse rounded bg-slate-200" />
      ))}
    </div>
  );
}

export function DetailPanelEmpty() {
  const { t } = useTranslation();
  return <div className="p-6 text-sm text-slate-500">{t("detail.empty")}</div>;
}

function LinesTable({ card }: { card: JobCard }) {
  const { t } = useTranslation();
  const { money, digits } = useFormatters();
  const lang = useLanguageStore((s) => s.lang);
  const totals = computeTotals(card.lines);

  return (
    <div>
      <h3 className="mb-2 font-semibold">{t("detail.lines")}</h3>
      <table className="w-full text-start text-sm">
        <thead className="text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="py-1 text-start">{t("detail.lineDescription")}</th>
            <th className="py-1 text-start">{t("detail.lineType")}</th>
            <th className="py-1 text-end">{t("detail.lineQty")}</th>
            <th className="py-1 text-end">{t("detail.lineUnitPrice")}</th>
            <th className="py-1 text-end">{t("detail.lineTotal")}</th>
          </tr>
        </thead>
        <tbody>
          {card.lines.map((line) => (
            <tr key={line.id} className="border-t border-slate-100">
              <td className="py-1">{lang === "ar" ? line.descriptionAr : line.descriptionEn}</td>
              <td className="py-1">
                {line.type === "LABOUR" ? t("detail.typeLabour") : t("detail.typePart")}
              </td>
              <td className="py-1 text-end tabular-nums">{digits(String(line.qty))}</td>
              <td className="py-1 text-end tabular-nums">{money(line.unitPriceHalalas)}</td>
              <td className="py-1 text-end tabular-nums">{money(line.qty * line.unitPriceHalalas)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="mt-3 space-y-1 border-t border-slate-200 pt-2 text-sm">
        <div className="flex justify-between">
          <dt>{t("detail.subtotal")}</dt>
          <dd className="tabular-nums">{money(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{t("detail.vat")}</dt>
          <dd className="tabular-nums">{money(totals.vat)}</dd>
        </div>
        <div className="flex justify-between font-semibold">
          <dt>{t("detail.total")}</dt>
          <dd className="tabular-nums">{money(totals.total)}</dd>
        </div>
      </dl>
    </div>
  );
}

function Timeline({ card }: { card: JobCard }) {
  const { t } = useTranslation();
  const { date } = useFormatters();
  return (
    <div>
      <h3 className="mb-2 font-semibold">{t("detail.timeline")}</h3>
      <ol className="border-s-2 border-slate-200 ps-4">
        {card.history.map((entry) => (
          <li key={entry.stage} className="relative pb-3">
            <span className="absolute -start-[21px] top-1 h-3 w-3 rounded-full bg-brand" />
            <div className="font-medium">{t(`stages.${entry.stage}`)}</div>
            <div className="text-xs text-slate-500">
              <Bdi>{date(entry.at)}</Bdi>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function DetailPanel({ cardId }: Props) {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.lang);
  const query = useQuery(jobCardDetailQuery(apiClient, cardId));
  const advance = useAdvanceMutation();
  const [errorDismissed, setErrorDismissed] = useState(false);

  useEffect(() => {
    setErrorDismissed(false);
  }, [cardId]);

  if (query.isLoading) return <DetailPanelSkeleton />;

  if (query.isError) {
    return (
      <div className="p-4" role="alert">
        <p className="mb-2 text-sm text-red-700">{t("detail.error")}</p>
        <button
          type="button"
          onClick={() => query.refetch()}
          className="rounded bg-brand px-3 py-1.5 text-sm text-white focus-visible:outline-2 focus-visible:outline-accent"
        >
          {t("detail.retry")}
        </button>
      </div>
    );
  }

  const card = query.data;
  if (!card) return <DetailPanelEmpty />;

  const next = nextStage(card.stage);
  const customerName = lang === "ar" ? card.customer.nameAr : card.customer.nameEn;
  const technicianName = lang === "ar" ? card.technicianAr ?? card.technician : card.technician;
  const workshopName = lang === "ar" ? card.workshopAr ?? card.workshop : card.workshop;

  return (
    <div className="space-y-5 p-4">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            <Bdi>{card.jobNumber}</Bdi>
          </h2>
          <span className={`rounded px-2 py-0.5 text-xs font-medium ${STAGE_BADGE_CLASSES[card.stage]}`}>
            {t(`stages.${card.stage}`)}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-slate-500">{t("detail.plate")}</dt>
          <dd>
            <Bdi>{card.plate}</Bdi>
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("detail.car")}</dt>
          <dd>
            <Bdi>
              {card.car.make} {card.car.model} {card.car.year}
            </Bdi>
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("detail.customer")}</dt>
          <dd>{customerName}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("detail.phone")}</dt>
          <dd dir="ltr" className="text-start">
            {card.customer.phone}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("detail.technician")}</dt>
          <dd>{technicianName}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t("detail.workshop")}</dt>
          <dd>{workshopName}</dd>
        </div>
      </dl>

      <Timeline card={card} />
      <LinesTable card={card} />

      <div>
        <button
          type="button"
          disabled={!next || (advance.isPending && advance.variables === card.id)}
          onClick={() => {
            setErrorDismissed(false);
            advance.mutate(card.id);
          }}
          className="w-full rounded bg-brand px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-accent"
        >
          {advance.isPending && advance.variables === card.id ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              {t(`detail.advance`, { stage: next ? t(`stages.${next}`) : "" })}
            </span>
          ) : next ? (
            t("detail.advance", { stage: t(`stages.${next}`) })
          ) : (
            t("detail.advanceDisabled")
          )}
        </button>

        {advance.isError && advance.variables === card.id && !errorDismissed && (
          <div
            role="alert"
            className="mt-2 flex items-center justify-between gap-2 rounded bg-red-50 p-2 text-sm text-red-700"
          >
            <span>{t("detail.advanceError")}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => advance.mutate(card.id)}
                className="font-medium underline"
              >
                {t("detail.retry")}
              </button>
              <button
                type="button"
                onClick={() => setErrorDismissed(true)}
                aria-label={t("detail.closeDrawer")}
                className="text-red-700"
              >
                ×
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
