import { queryOptions } from "@tanstack/react-query";
import type { ApiClient } from "./client";

export const jobCardKeys = {
  // Keyed by search text only (not stage): the web app applies the stage
  // filter client-side with `select` so the filtered list and the stage
  // counts always come from the same cached data and agree with each other.
  // The API's `stage` param still exists and is used by the mobile app.
  list: (q: string) => ["job-cards", "list", q] as const,
  detail: (id: string) => ["job-cards", "detail", id] as const,
};

export function jobCardsListQuery(client: ApiClient, q: string) {
  return queryOptions({
    queryKey: jobCardKeys.list(q),
    queryFn: () => client.listJobCards({ q }),
  });
}

export function jobCardDetailQuery(client: ApiClient, id: string) {
  return queryOptions({
    queryKey: jobCardKeys.detail(id),
    queryFn: () => client.getJobCard(id),
    enabled: Boolean(id),
  });
}
