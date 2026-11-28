import { afterEach, describe, expect, it, vi } from "vitest";
import { createApiClient } from "./client";
import { ApiError, ApiValidationError } from "./errors";

function mockFetchOnce(status: number, body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api client", () => {
  it("throws ApiValidationError when a job card response is malformed", async () => {
    mockFetchOnce(200, [{ id: "jc_1", jobNumber: "JC-1" /* missing required fields */ }]);
    const client = createApiClient();
    await expect(client.listJobCards()).rejects.toBeInstanceOf(ApiValidationError);
  });

  it("throws ApiError with status and code on an error response", async () => {
    mockFetchOnce(404, { code: "NOT_FOUND" });
    const client = createApiClient();
    try {
      await client.getJobCard("missing");
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(404);
      expect((error as ApiError).code).toBe("NOT_FOUND");
    }
  });
});
