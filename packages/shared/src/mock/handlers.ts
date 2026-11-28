import { http, HttpResponse, delay } from "msw";
import { createMockApi, type MockApiConfig } from "./handlers-core";

/** Builds the shared MSW request handlers, wired to one in-memory mock API instance. */
export function createHandlers(config: MockApiConfig = {}) {
  const api = createMockApi(config);

  return [
    http.get("*/api/job-cards", async ({ request }) => {
      await delay(api.delayMs());
      const url = new URL(request.url);
      const result = api.listJobCards({
        stage: url.searchParams.get("stage") ?? undefined,
        q: url.searchParams.get("q") ?? undefined,
      });
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.get("*/api/job-cards/:id", async ({ params }) => {
      await delay(api.delayMs());
      const result = api.getJobCard(String(params.id));
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.post("*/api/job-cards/:id/advance", async ({ params }) => {
      await delay(api.delayMs());
      const result = api.advanceJobCard(String(params.id));
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.post("*/api/job-cards/:id/quote-decision", async ({ request, params }) => {
      await delay(api.delayMs());
      const body = (await request.json()) as { decision: "approve" | "reject" };
      const result = api.quoteDecision(String(params.id), body.decision);
      return HttpResponse.json(result.body, { status: result.status });
    }),
  ];
}
