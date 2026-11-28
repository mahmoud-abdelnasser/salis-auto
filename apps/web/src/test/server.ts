import { createNodeMockApi } from "@salis-auto/shared/mock/node";
import { JobCardStore, createSeedJobCards } from "@salis-auto/shared";

/**
 * Deterministic test server: delay is 0 and the RNG is injectable per test so
 * the random 10% failure can be forced on or off.
 */
export function createTestServer(rng: () => number = () => 1) {
  const store = new JobCardStore(createSeedJobCards());
  const server = createNodeMockApi({ store, rng, failureRate: 0.1, delayMs: () => 0 });
  return Object.assign(server, { store });
}

/** An RNG whose next return value(s) can be queued from a test, for forcing one failure then success. */
export function createQueuedRng(defaultValue = 1) {
  const queue: number[] = [];
  const rng = () => (queue.length > 0 ? (queue.shift() as number) : defaultValue);
  return { rng, push: (value: number) => queue.push(value) };
}
