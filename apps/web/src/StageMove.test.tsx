import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./i18n";
import { App } from "./App";
import { createTestServer, createQueuedRng } from "./test/server";
import { useBoardUiStore, useDigitsStore, useLanguageStore } from "./store/uiStore";

const queuedRng = createQueuedRng(1); // default: never fail, unless a test queues a failure
const server = createTestServer(queuedRng.rng);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  server.store.reset();
  useLanguageStore.setState({ lang: "ar" });
  useDigitsStore.setState({ numerals: "latn" });
  useBoardUiStore.setState({ selectedCardId: null, stageFilter: "ALL", searchText: "" });
  window.localStorage.clear();
});
afterAll(() => server.close());

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
}

async function selectJc1001(user: ReturnType<typeof userEvent.setup>) {
  await waitFor(() => expect(screen.getByText("فهد القحطاني")).toBeInTheDocument());
  await user.click(screen.getByText("فهد القحطاني"));
  await waitFor(() => expect(screen.getByRole("button", { name: /نقل إلى/ })).toBeInTheDocument());
}

describe("advance (move to next stage)", () => {
  it("moves the card to the next stage and updates counts without reload, on success", async () => {
    const user = userEvent.setup();
    renderApp();
    await selectJc1001(user);

    const checkedInChip = screen.getByRole("tab", { name: /تم الاستلام/ });
    expect(checkedInChip.textContent).toContain("3");

    await user.click(screen.getByRole("button", { name: /نقل إلى الفحص/ }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /نقل إلى بانتظار الموافقة/ })).toBeInTheDocument();
    });

    await waitFor(() => {
      const refreshedChip = screen.getByRole("tab", { name: /تم الاستلام/ });
      expect(refreshedChip.textContent).toContain("2");
    });
  });

  it("rolls back on a forced failure, shows an error with retry, and retry succeeds", async () => {
    const user = userEvent.setup();
    renderApp();
    await selectJc1001(user);

    queuedRng.push(0); // force the next advance call to fail (0 < failureRate)

    await user.click(screen.getByRole("button", { name: /نقل إلى الفحص/ }));

    await waitFor(() => expect(screen.getByText("فشل نقل الطلب")).toBeInTheDocument());

    // rolled back: still shows "Checked In" stage badge in the detail header
    expect(screen.getAllByText("تم الاستلام").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "إعادة المحاولة" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: /نقل إلى بانتظار الموافقة/ })).toBeInTheDocument(),
    );
    expect(screen.queryByText("فشل نقل الطلب")).not.toBeInTheDocument();
  });
});
