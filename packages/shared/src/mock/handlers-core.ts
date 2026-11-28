import { nextStage } from "../domain/stages";
import type { JobCard, ApiErrorBody } from "../domain/schemas";
import { normalizePlateText, normalizeSearchText } from "../i18n/normalizeSearchText";
import { JobCardStore } from "./store";

export interface MockApiResult<T> {
  status: number;
  body: T | ApiErrorBody;
}

export interface MockApiConfig {
  store?: JobCardStore;
  /** Returns a number in [0, 1). Injectable so tests are deterministic. */
  rng?: () => number;
  /** Fraction of advance/quote-decision requests that fail at random, e.g. 0.1. */
  failureRate?: number;
  delayMs?: () => number;
}

function cardMatchesSearch(card: JobCard, query: string): boolean {
  const normalizedQuery = normalizeSearchText(query);
  const plateQuery = normalizePlateText(query);
  if (!normalizedQuery) return true;

  const haystacks = [
    normalizeSearchText(card.plate),
    normalizeSearchText(card.jobNumber),
    normalizeSearchText(card.customer.nameAr),
    normalizeSearchText(card.customer.nameEn),
  ];
  if (haystacks.some((h) => h.includes(normalizedQuery))) return true;

  return normalizePlateText(card.plate).includes(plateQuery);
}

function temporaryFailure(): MockApiResult<ApiErrorBody> {
  return {
    status: 503,
    body: { code: "TEMPORARY_FAILURE", message: "A temporary error occurred. Please retry." },
  };
}

export function createMockApi(config: MockApiConfig = {}) {
  const store = config.store ?? new JobCardStore();
  const rng = config.rng ?? Math.random;
  const failureRate = config.failureRate ?? 0.1;
  const delayMs = config.delayMs ?? (() => 300 + Math.floor(Math.random() * 500));

  function listJobCards(params: { stage?: string; q?: string } = {}): MockApiResult<JobCard[]> {
    let cards = store.list();
    if (params.stage) {
      cards = cards.filter((c) => c.stage === params.stage);
    }
    if (params.q) {
      cards = cards.filter((c) => cardMatchesSearch(c, params.q as string));
    }
    return { status: 200, body: cards };
  }

  function getJobCard(id: string): MockApiResult<JobCard | ApiErrorBody> {
    const card = store.get(id);
    if (!card) return { status: 404, body: { code: "NOT_FOUND" } };
    return { status: 200, body: card };
  }

  function advanceJobCard(id: string): MockApiResult<JobCard | ApiErrorBody> {
    const card = store.get(id);
    if (!card) return { status: 404, body: { code: "NOT_FOUND" } };

    const next = nextStage(card.stage);
    if (!next) {
      return { status: 409, body: { code: "INVALID_TRANSITION" } };
    }

    if (rng() < failureRate) {
      return temporaryFailure();
    }

    const updated: JobCard = {
      ...card,
      stage: next,
      history: [...card.history, { stage: next, at: new Date().toISOString() }],
    };
    store.set(updated);
    return { status: 200, body: updated };
  }

  function quoteDecision(
    id: string,
    decision: "approve" | "reject",
  ): MockApiResult<JobCard | ApiErrorBody> {
    const card = store.get(id);
    if (!card) return { status: 404, body: { code: "NOT_FOUND" } };

    if (card.stage !== "AWAITING_APPROVAL") {
      return { status: 409, body: { code: "INVALID_TRANSITION" } };
    }

    if (rng() < failureRate) {
      return temporaryFailure();
    }

    if (decision === "approve") {
      const nextApproved = nextStage(card.stage) ?? card.stage;
      const updated: JobCard = {
        ...card,
        stage: nextApproved,
        quoteDecision: undefined,
        history: [...card.history, { stage: nextApproved, at: new Date().toISOString() }],
      };
      store.set(updated);
      return { status: 200, body: updated };
    }

    const updated: JobCard = { ...card, quoteDecision: "REJECTED" };
    store.set(updated);
    return { status: 200, body: updated };
  }

  return { store, delayMs, listJobCards, getJobCard, advanceJobCard, quoteDecision };
}

export type MockApi = ReturnType<typeof createMockApi>;
