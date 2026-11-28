import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { computeTotals, jobCardKeys, type JobCard } from "@salis-auto/shared";
import type { Lang } from "../store/mobileStore";
import { getFormatters } from "../formatters";
import { apiClient } from "../apiClient";

interface Props {
  card: JobCard;
  lang: Lang;
}

export function QuoteSection({ card, lang }: Props) {
  const { t } = useTranslation();
  const { money } = getFormatters(lang);
  const totals = computeTotals(card.lines);
  const queryClient = useQueryClient();

  const decide = useMutation({
    mutationFn: (decision: "approve" | "reject") => apiClient.quoteDecision(card.id, decision),
    onSuccess: (updated) => {
      queryClient.setQueryData(jobCardKeys.detail(card.id), updated);
    },
  });

  function handleReject() {
    Alert.alert(
      t("mobile.quote.rejectConfirmTitle"),
      t("mobile.quote.rejectConfirmMessage"),
      [
        { text: t("mobile.quote.rejectConfirmCancel"), style: "cancel" },
        {
          text: t("mobile.quote.rejectConfirmYes"),
          style: "destructive",
          onPress: () => decide.mutate("reject"),
        },
      ],
    );
  }

  if (card.quoteDecision === "REJECTED") {
    return (
      <View style={styles.rejectedNotice}>
        <Text style={styles.rejectedNoticeText}>{t("mobile.quote.rejectedNotice")}</Text>
      </View>
    );
  }

  const pendingDecision = decide.variables;
  const isApproving = decide.isPending && pendingDecision === "approve";
  const isRejecting = decide.isPending && pendingDecision === "reject";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t("mobile.quote.title")}</Text>

      {card.lines.map((line) => (
        <View key={line.id} style={styles.lineRow}>
          <Text style={styles.lineDescription} numberOfLines={1}>
            {lang === "ar" ? line.descriptionAr : line.descriptionEn} × {line.qty}
          </Text>
          <Text style={styles.lineTotal}>{money(line.qty * line.unitPriceHalalas)}</Text>
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.totalsRow}>
        <Text style={styles.totalsLabel}>{t("detail.subtotal")}</Text>
        <Text style={styles.totalsValue}>{money(totals.subtotal)}</Text>
      </View>
      <View style={styles.totalsRow}>
        <Text style={styles.totalsLabel}>{t("detail.vat")}</Text>
        <Text style={styles.totalsValue}>{money(totals.vat)}</Text>
      </View>
      <View style={styles.totalsRow}>
        <Text style={[styles.totalsLabel, styles.bold]}>{t("detail.total")}</Text>
        <Text style={[styles.totalsValue, styles.bold]}>{money(totals.total)}</Text>
      </View>

      <View style={styles.buttonsRow}>
        <Pressable
          onPress={() => decide.mutate("approve")}
          disabled={decide.isPending}
          style={[styles.button, styles.approveButton, decide.isPending && styles.buttonDisabled]}
        >
          {isApproving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t("mobile.quote.approve")}</Text>
          )}
        </Pressable>
        <Pressable
          onPress={handleReject}
          disabled={decide.isPending}
          style={[styles.button, styles.rejectButton, decide.isPending && styles.buttonDisabled]}
        >
          {isRejecting ? (
            <ActivityIndicator color="#0B1F3B" />
          ) : (
            <Text style={[styles.buttonText, styles.rejectButtonText]}>
              {t("mobile.quote.reject")}
            </Text>
          )}
        </Pressable>
      </View>

      {decide.isError && (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{t("mobile.quote.error")}</Text>
          <Pressable onPress={() => decide.mutate(pendingDecision ?? "approve")}>
            <Text style={styles.retryText}>{t("mobile.quote.retry")}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#F8FAFC", borderRadius: 12, padding: 14, marginBottom: 16 },
  title: { fontSize: 16, fontWeight: "700", color: "#0B1F3B", marginBottom: 8 },
  lineRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  lineDescription: { flex: 1, color: "#334155", fontSize: 13, paddingEnd: 8 },
  lineTotal: { color: "#0B1F3B", fontSize: 13 },
  divider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 8 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 2 },
  totalsLabel: { color: "#64748B", fontSize: 13 },
  totalsValue: { color: "#0B1F3B", fontSize: 13 },
  bold: { fontWeight: "700" },
  buttonsRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  approveButton: { backgroundColor: "#0A5ED7" },
  rejectButton: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#0B1F3B" },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontWeight: "700" },
  rejectButtonText: { color: "#0B1F3B" },
  errorRow: { marginTop: 10, flexDirection: "row", justifyContent: "space-between" },
  errorText: { color: "#B91C1C", fontSize: 13 },
  retryText: { color: "#0A5ED7", fontWeight: "700", fontSize: 13 },
  rejectedNotice: {
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  rejectedNoticeText: { color: "#92400E", fontSize: 13 },
});
