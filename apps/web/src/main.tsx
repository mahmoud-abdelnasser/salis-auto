import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./i18n";
import "./index.css";
import { App } from "./App";
import { startMockApi } from "./mocks/startMockApi";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

async function bootstrap() {
  await startMockApi();

  const root = document.getElementById("root");
  if (!root) throw new Error("Root element not found");

  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  );
}

void bootstrap();
