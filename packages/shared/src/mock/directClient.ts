import type { z } from "zod";
import { jobCardListSchema, jobCardSchema } from "../domain/schemas";
import type { JobCard } from "../domain/schemas";
import { ApiError, ApiValidationError } from "../api/errors";
import { createMockApi, type MockApiConfig } from "./handlers-core";
import type { ListJobCardsParams } from "../api/client";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function handle<T>(result: { status: number; body: unknown }, schema: z.ZodType<T>): T {
  if (result.status >= 200 && result.status < 300) {
    const parsed = schema.safeParse(result.body);
    if (!parsed.success) {
      // eslint-disable-next-line no-console
      console.error("Mock API response failed schema validation", parsed.error, result.body);
      throw new ApiValidationError("The server returned data in an unexpected shape.");
    }
    return parsed.data;
  }
  throw new ApiError(result.status, result.body as { code: string; message?: string });
}

/**
 * A fetch-free API client that calls the framework-free mock API core
 * in-process, with the same artificial delay/failure behaviour as the MSW
 * adapters. Used by the mobile app instead of `msw/native`, which can be
 * unreliable in Expo Go (documented in the mobile README).
 */
export function createDirectApiClient(config: MockApiConfig = {}) {
  const api = createMockApi(config);

  return {
    async listJobCards(params: ListJobCardsParams = {}): Promise<JobCard[]> {
      await delay(api.delayMs());
      return handle(api.listJobCards(params), jobCardListSchema);
    },
    async getJobCard(id: string): Promise<JobCard> {
      await delay(api.delayMs());
      return handle(api.getJobCard(id), jobCardSchema);
    },
    async advanceJobCard(id: string): Promise<JobCard> {
      await delay(api.delayMs());
      return handle(api.advanceJobCard(id), jobCardSchema);
    },
    async quoteDecision(id: string, decision: "approve" | "reject"): Promise<JobCard> {
      await delay(api.delayMs());
      return handle(api.quoteDecision(id, decision), jobCardSchema);
    },
  };
}

export type DirectApiClient = ReturnType<typeof createDirectApiClient>;
