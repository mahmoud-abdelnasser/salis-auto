import { setupWorker } from "msw/browser";
import { createHandlers } from "./handlers";
import type { MockApiConfig } from "./handlers-core";

export function createBrowserMockApi(config: MockApiConfig = {}) {
  return setupWorker(...createHandlers(config));
}
