import type { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { STAGES, type Stage } from "@salis-auto/shared";
import type { StageCounts } from "../hooks/useJobCards";
import { useFormatters } from "../hooks/useFormatters";

interface Props {
  value: Stage | "ALL";
  counts: StageCounts | undefined;
  onChange: (value: Stage | "ALL") => void;
}

const ORDER: Array<Stage | "ALL"> = ["ALL", ...STAGES];

export function StageFilterChips({ value, counts, onChange }: Props) {
  const { t } = useTranslation();
  const { digits } = useFormatters();

  function handleKeyDown(e: KeyboardEvent, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    // In RTL, visual "next" (toward the end) is ArrowLeft; in LTR it is ArrowRight.
    const isRtl = document.documentElement.dir === "rtl";
    const forward = isRtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
    const delta = forward ? 1 : -1;
    const nextIndex = (index + delta + ORDER.length) % ORDER.length;
    const nextButton = document.getElementById(`stage-chip-${ORDER[nextIndex]}`);
    nextButton?.focus();
  }

  return (
    <div role="tablist" aria-label={t("list.allStages")} className="flex flex-wrap gap-2 px-4 py-3">
      {ORDER.map((stage, index) => {
        const selected = value === stage;
        const label = stage === "ALL" ? t("list.allStages") : t(`stages.${stage}`);
        const count = counts?.[stage] ?? 0;
        return (
          <button
            key={stage}
            id={`stage-chip-${stage}`}
            type="button"
            role="tab"
            aria-pressed={selected}
            aria-selected={selected}
            tabIndex={0}
            onClick={() => onChange(stage)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-accent ${
              selected
                ? "border-brand bg-brand text-white"
                : "border-slate-300 bg-white text-navy hover:border-brand"
            }`}
          >
            {label} <span className="ms-1 tabular-nums">({digits(String(count))})</span>
          </button>
        );
      })}
    </div>
  );
}
