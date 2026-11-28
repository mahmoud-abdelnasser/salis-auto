import { createBrowserMockApi } from "@salis-auto/shared/mock/browser";

/** Starts the MSW browser worker. Call once before rendering the app. */
export async function startMockApi(): Promise<void> {
  const worker = createBrowserMockApi();
  await worker.start({ onUnhandledRequest: "bypass" });
}
