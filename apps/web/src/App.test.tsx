import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./i18n";
import { App } from "./App";
import { createTestServer } from "./test/server";
import { useBoardUiStore, useDigitsStore, useLanguageStore } from "./store/uiStore";

const server = createTestServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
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

describe("job card board", () => {
  it("renders Arabic customer names and totals, RTL by default", async () => {
    renderApp();
    expect(document.documentElement.dir).toBe("rtl");

    await waitFor(() => expect(screen.getByText("محمد العتيبي")).toBeInTheDocument());
    const row = screen.getByText("محمد العتيبي").closest("tr");
    expect(row).not.toBeNull();
    expect(within(row as HTMLElement).getByText(/517\.50/)).toBeInTheDocument();
  });

  it("shows stage chip counts that match the visible list", async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText("محمد العتيبي")).toBeInTheDocument());

    const allChip = screen.getByRole("tab", { name: /الكل/ });
    expect(within(allChip).getByText("(14)")).toBeInTheDocument();

    const user = userEvent.setup();
    const readyChip = screen.getByRole("tab", { name: /جاهز للتسليم/ });
    await user.click(readyChip);

    await waitFor(() => {
      const rows = screen.getAllByRole("row").filter((r) => r.hasAttribute("data-row-id"));
      expect(rows).toHaveLength(2);
    });
  });

  it("filters with search for العتيبي and shows empty state for no match", async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText("محمد العتيبي")).toBeInTheDocument());

    const user = userEvent.setup();
    const search = screen.getByPlaceholderText("ابحث برقم اللوحة، رقم الطلب أو اسم العميل");
    await user.type(search, "العتيبي");

    await waitFor(() => {
      const rows = screen.getAllByRole("row").filter((r) => r.hasAttribute("data-row-id"));
      expect(rows).toHaveLength(1);
    });

    await user.clear(search);
    await user.type(search, "no-such-customer-zzz");

    await waitFor(() => expect(screen.getByText("لا توجد طلبات مطابقة")).toBeInTheDocument());
  });

  it("switches document dir/lang to ltr/en on language toggle", async () => {
    renderApp();
    await waitFor(() => expect(screen.getByText("محمد العتيبي")).toBeInTheDocument());

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "English" }));

    await waitFor(() => expect(document.documentElement.dir).toBe("ltr"));
    expect(document.documentElement.lang).toBe("en");
  });
});
