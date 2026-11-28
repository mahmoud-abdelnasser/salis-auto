import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { jobCardDetailQuery, jobCardsListQuery } from "@salis-auto/shared";
import { apiClient } from "../apiClient";
import { useDemoCardStore, useLanguageStore } from "../store/mobileStore";
import { applyDirectionAndReloadIfNeeded } from "../directionReload";
import { ProgressTracker } from "../components/ProgressTracker";
import { InfoBlock } from "../components/InfoBlock";
import { QuoteSection } from "../components/QuoteSection";
import { DevCardSwitcher } from "../components/DevCardSwitcher";
import { Bdi } from "../components/Bdi";

export function TrackRepairScreen() {
  const { t } = useTranslation();
  const lang = useLanguageStore((s) => s.lang);
  const setLang = useLanguageStore((s) => s.setLang);
  const cardId = useDemoCardStore((s) => s.cardId);
  const setCardId = useDemoCardStore((s) => s.setCardId);
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const detailQuery = useQuery(jobCardDetailQuery(apiClient, cardId));
  // Only used to populate the dev card switcher with every seeded card.
  const allCardsQuery = useQuery(jobCardsListQuery(apiClient, ""));

  async function handleRefresh() {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ["job-cards"] });
    setRefreshing(false);
  }

  async function handleToggleLang() {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    await applyDirectionAndReloadIfNeeded(next);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            title={t("mobile.pullToRefresh")}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t("mobile.title")}</Text>
          <Pressable onPress={handleToggleLang}>
            <Text style={styles.langToggle}>{t("mobile.languageToggle")}</Text>
          </Pressable>
        </View>

        {allCardsQuery.data && (
          <DevCardSwitcher cards={allCardsQuery.data} selectedId={cardId} onSelect={setCardId} />
        )}

        {detailQuery.isLoading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#0A5ED7" />
            <Text style={styles.loadingText}>{t("mobile.loading")}</Text>
          </View>
        )}

        {detailQuery.isError && (
          <View style={styles.centered}>
            <Text style={styles.errorText}>{t("mobile.error")}</Text>
            <Pressable onPress={() => detailQuery.refetch()} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>{t("mobile.retry")}</Text>
            </Pressable>
          </View>
        )}

        {detailQuery.data && (
          <>
            <View style={styles.jobHeader}>
              <Bdi style={styles.jobNumber}>{detailQuery.data.jobNumber}</Bdi>
              <Text style={styles.stageBadge}>{t(`stages.${detailQuery.data.stage}`)}</Text>
            </View>

            <InfoBlock card={detailQuery.data} lang={lang} />
            <ProgressTracker card={detailQuery.data} lang={lang} />

            {detailQuery.data.stage === "AWAITING_APPROVAL" && (
              <QuoteSection card={detailQuery.data} lang={lang} />
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#0B1F3B" },
  langToggle: { color: "#0A5ED7", fontWeight: "600" },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 12,
  },
  jobNumber: { fontSize: 18, fontWeight: "700", color: "#0B1F3B" },
  stageBadge: {
    backgroundColor: "rgba(249,115,22,0.2)",
    color: "#0B1F3B",
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  centered: { alignItems: "center", paddingVertical: 32 },
  loadingText: { marginTop: 8, color: "#64748B" },
  errorText: { color: "#B91C1C", marginBottom: 8 },
  retryButton: { backgroundColor: "#0A5ED7", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  retryButtonText: { color: "#fff", fontWeight: "700" },
});
