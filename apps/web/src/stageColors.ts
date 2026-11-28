import type { Stage } from "@salis-auto/shared";

/**
 * One background per stage so the board reads at a glance, while keeping
 * navy text on every one (checked against contrast — all are light pastel
 * tints) per the PRD's accessible-colour-pairs requirement. Orange stays on
 * AWAITING_APPROVAL as the PRD calls for ("awaiting approval" attention).
 */
export const STAGE_BADGE_CLASSES: Record<Stage, string> = {
  CHECKED_IN: "bg-slate-200 text-navy",
  INSPECTION: "bg-sky-100 text-navy",
  AWAITING_APPROVAL: "bg-accent/20 text-navy",
  IN_REPAIR: "bg-amber-100 text-navy",
  QUALITY_CHECK: "bg-purple-100 text-navy",
  READY_FOR_DELIVERY: "bg-green-100 text-navy",
};
