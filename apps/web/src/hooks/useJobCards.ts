import { useQuery } from "@tanstack/react-query";
import { jobCardsListQuery, STAGES, type JobCard, type Stage } from "@salis-auto/shared";
import { apiClient } from "../apiClient";

export type StageCounts = Record<Stage, number> & { ALL: number };

function computeCounts(cards: JobCard[]): StageCounts {
  const counts = { ALL: cards.length } as StageCounts;
  for (const stage of STAGES) {
    counts[stage] = 0;
  }
  for (const card of cards) {
    counts[card.stage] += 1;
  }
  return counts;
}

interface JobCardsSelection {
  all: JobCard[];
  filtered: JobCard[];
  counts: StageCounts;
}

/**
 * One query keyed by search text only. The stage filter is applied here via
 * `select`, so the filtered list and the stage counts are always derived
 * from the same snapshot and can never disagree with each other.
 */
export function useJobCards(searchText: string, stageFilter: Stage | "ALL") {
  return useQuery({
    ...jobCardsListQuery(apiClient, searchText),
    select: (data): JobCardsSelection => ({
      all: data,
      filtered: stageFilter === "ALL" ? data : data.filter((c) => c.stage === stageFilter),
      counts: computeCounts(data),
    }),
  });
}
