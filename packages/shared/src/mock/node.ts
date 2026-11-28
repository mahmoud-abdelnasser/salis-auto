import { setupServer } from "msw/node";
import { createHandlers } from "./handlers";
import type { MockApiConfig } from "./handlers-core";

export function createNodeMockApi(config: MockApiConfig = {}) {
  return setupServer(...createHandlers(config));
}
