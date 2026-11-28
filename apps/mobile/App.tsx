import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import "./src/i18n";
import { useLanguageStore } from "./src/store/mobileStore";
import { applyDirectionAndReloadIfNeeded } from "./src/directionReload";
import { TrackRepairScreen } from "./src/screens/TrackRepairScreen";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

function Root() {
  const lang = useLanguageStore((s) => s.lang);
  const { i18n } = useTranslation();

  useEffect(() => {
    void i18n.changeLanguage(lang);
    // No-ops if I18nManager already matches the persisted language; only
    // reloads (once) right after a user-initiated language toggle.
    void applyDirectionAndReloadIfNeeded(lang);
  }, [lang, i18n]);

  return <TrackRepairScreen />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Root />
    </QueryClientProvider>
  );
}
