import type { z } from "zod";
import { apiErrorSchema, jobCardListSchema, jobCardSchema } from "../domain/schemas";
import type { JobCard } from "../domain/schemas";
import { ApiError, ApiValidationError } from "./errors";

async function parseJson<T>(schema: z.ZodType<T>, response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    const errorResult = apiErrorSchema.safeParse(data);
    if (errorResult.success) {
      throw new ApiError(response.status, errorResult.data);
    }
    throw new ApiError(response.status, { code: "UNKNOWN_ERROR" });
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    // Logged unconditionally (not gated on a bundler-specific dev flag) so this
    // works identically on web (Vite) and mobile (Metro/Hermes).
    // eslint-disable-next-line no-console
    console.error("API response failed schema validation", result.error, data);
    throw new ApiValidationError("The server returned data in an unexpected shape.");
  }
  return result.data;
}

export interface ListJobCardsParams {
  stage?: string;
  q?: string;
}

export function createApiClient(baseUrl = "/api") {
  async function listJobCards(params: ListJobCardsParams = {}): Promise<JobCard[]> {
    const search = new URLSearchParams();
    if (params.stage) search.set("stage", params.stage);
    if (params.q) search.set("q", params.q);
    const query = search.toString();
    const response = await fetch(`${baseUrl}/job-cards${query ? `?${query}` : ""}`);
    return parseJson(jobCardListSchema, response);
  }

  async function getJobCard(id: string): Promise<JobCard> {
    const response = await fetch(`${baseUrl}/job-cards/${id}`);
    return parseJson(jobCardSchema, response);
  }

  async function advanceJobCard(id: string): Promise<JobCard> {
    const response = await fetch(`${baseUrl}/job-cards/${id}/advance`, { method: "POST" });
    return parseJson(jobCardSchema, response);
  }

  async function quoteDecision(id: string, decision: "approve" | "reject"): Promise<JobCard> {
    const response = await fetch(`${baseUrl}/job-cards/${id}/quote-decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    return parseJson(jobCardSchema, response);
  }

  return { listJobCards, getJobCard, advanceJobCard, quoteDecision };
}

export type ApiClient = ReturnType<typeof createApiClient>;
export { ApiError, ApiValidationError } from "./errors";
