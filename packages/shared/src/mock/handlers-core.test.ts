import { describe, expect, it } from "vitest";
import { createMockApi } from "./handlers-core";
import { JobCardStore } from "./store";
import { createSeedJobCards } from "./seed";

function freshApi(overrides: Parameters<typeof createMockApi>[0] = {}) {
  return createMockApi({
    store: new JobCardStore(createSeedJobCards()),
    rng: () => 1, // never trigger random failure unless overridden
    failureRate: 0,
    ...overrides,
  });
}

describe("mock API core", () => {
  it("lists all seeded job cards with lines and history", () => {
    const api = freshApi();
    const result = api.listJobCards();
    expect(result.status).toBe(200);
    const cards = result.body as ReturnType<typeof createSeedJobCards>;
    expect(cards.length).toBeGreaterThanOrEqual(14);
    expect(cards.every((c) => Array.isArray(c.lines) && Array.isArray(c.history))).toBe(true);
  });

  it("returns 404 for an unknown job card", () => {
    const api = freshApi();
    expect(api.getJobCard("nope").status).toBe(404);
  });

  it("advances a card to the next stage and appends history", () => {
    const api = freshApi();
    const before = api.getJobCard("jc_1001");
    const result = api.advanceJobCard("jc_1001");
    expect(result.status).toBe(200);
    const updated = result.body as ReturnType<typeof createSeedJobCards>[number];
    expect(updated.stage).toBe("INSPECTION");
    expect(updated.history.length).toBe(
      (before.body as typeof updated).history.length + 1,
    );
  });

  it("returns 409 when advancing a card already at READY_FOR_DELIVERY", () => {
    const api = freshApi();
    const result = api.advanceJobCard("jc_1050");
    expect(result.status).toBe(409);
    expect((result.body as { code: string }).code).toBe("INVALID_TRANSITION");
  });

  it("rejecting a quote keeps the stage and marks quoteDecision REJECTED", () => {
    const api = freshApi();
    const result = api.quoteDecision("jc_1042", "reject");
    expect(result.status).toBe(200);
    const updated = result.body as ReturnType<typeof createSeedJobCards>[number];
    expect(updated.stage).toBe("AWAITING_APPROVAL");
    expect(updated.quoteDecision).toBe("REJECTED");
  });

  it("approving a quote moves the card to IN_REPAIR", () => {
    const api = freshApi();
    const result = api.quoteDecision("jc_1042", "approve");
    expect(result.status).toBe(200);
    const updated = result.body as ReturnType<typeof createSeedJobCards>[number];
    expect(updated.stage).toBe("IN_REPAIR");
  });

  it("rejects a quote decision outside AWAITING_APPROVAL with 409", () => {
    const api = freshApi();
    const result = api.quoteDecision("jc_1001", "approve");
    expect(result.status).toBe(409);
  });

  it("returns a temporary failure when the injected rng crosses the failure rate", () => {
    const api = freshApi({ rng: () => 0, failureRate: 0.1 });
    const result = api.advanceJobCard("jc_1001");
    expect(result.status).toBe(503);
    expect((result.body as { code: string }).code).toBe("TEMPORARY_FAILURE");
  });

  it("filters by search query using normalizeSearchText rules", () => {
    const api = freshApi();
    for (const q of ["العتيبي", "محمد", "4521", "1042", "jc-2026", "alotaibi"]) {
      const result = api.listJobCards({ q });
      const cards = result.body as ReturnType<typeof createSeedJobCards>;
      expect(cards.some((c) => c.id === "jc_1042")).toBe(true);
    }
  });

  it("filters by stage", () => {
    const api = freshApi();
    const result = api.listJobCards({ stage: "READY_FOR_DELIVERY" });
    const cards = result.body as ReturnType<typeof createSeedJobCards>;
    expect(cards.every((c) => c.stage === "READY_FOR_DELIVERY")).toBe(true);
    expect(cards.length).toBeGreaterThan(0);
  });
});
