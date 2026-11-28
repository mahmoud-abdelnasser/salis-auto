export const STAGES = [
  "CHECKED_IN",
  "INSPECTION",
  "AWAITING_APPROVAL",
  "IN_REPAIR",
  "QUALITY_CHECK",
  "READY_FOR_DELIVERY",
] as const;

export type Stage = (typeof STAGES)[number];

export function stageIndex(stage: Stage): number {
  return STAGES.indexOf(stage);
}

export function nextStage(stage: Stage): Stage | null {
  const index = stageIndex(stage);
  const next = STAGES[index + 1];
  return next ?? null;
}
