import { useMutation, useQueryClient } from "@tanstack/react-query";
import { nextStage, jobCardKeys, type JobCard } from "@salis-auto/shared";
import { apiClient } from "../apiClient";

interface MutationContext {
  snapshots: Array<{ queryKey: readonly unknown[]; data: JobCard[] | undefined }>;
}

/**
 * Advances a job card to its next stage with an optimistic update and
 * rollback on failure. Every active list query (there is normally just one,
 * for the current search text) is updated so the board reflects the change
 * immediately; `onSettled` re-fetches so the server result wins.
 */
export function useAdvanceMutation() {
  const queryClient = useQueryClient();

  return useMutation<JobCard, Error, string, MutationContext>({
    mutationFn: (id: string) => apiClient.advanceJobCard(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["job-cards", "list"] });

      const listQueries = queryClient.getQueriesData<JobCard[]>({
        queryKey: ["job-cards", "list"],
      });
      const snapshots = listQueries.map(([queryKey, data]) => ({ queryKey, data }));

      for (const [queryKey, data] of listQueries) {
        if (!data) continue;
        queryClient.setQueryData<JobCard[]>(
          queryKey,
          data.map((card) => {
            if (card.id !== id) return card;
            const next = nextStage(card.stage);
            if (!next) return card;
            return {
              ...card,
              stage: next,
              history: [...card.history, { stage: next, at: new Date().toISOString() }],
            };
          }),
        );
      }

      return { snapshots };
    },

    onError: (_error, _id, context) => {
      if (!context) return;
      for (const { queryKey, data } of context.snapshots) {
        queryClient.setQueryData(queryKey, data);
      }
    },

    onSettled: (_data, _error, id) => {
      void queryClient.invalidateQueries({ queryKey: ["job-cards", "list"] });
      void queryClient.invalidateQueries({ queryKey: jobCardKeys.detail(id) });
    },
  });
}
