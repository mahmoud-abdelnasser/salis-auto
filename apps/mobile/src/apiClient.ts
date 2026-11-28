import { createDirectApiClient } from "@salis-auto/shared";

// The mobile app has its own independent in-memory store (not shared with
// the web app) — see README "Assumptions". It calls the mock API core
// directly in-process rather than through `msw/native`, which can be
// unreliable in Expo Go (also documented in the README).
export const apiClient = createDirectApiClient();
