import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { STAGES, stageIndex, type JobCard } from "@salis-auto/shared";
import type { Lang } from "../store/mobileStore";
import { getFormatters } from "../formatters";
import { Bdi } from "./Bdi";

const NAVY = "#0B1F3B";
const ORANGE = "#F97316";
const SLATE = "#CBD5E1";

export function ProgressTracker({ card, lang }: { card: JobCard; lang: Lang }) {
  const { t } = useTranslation();
  const { date } = getFormatters(lang);
  const currentIndex = stageIndex(card.stage);

  return (
    <View style={styles.container}>
      {STAGES.map((stage, index) => {
        const completed = index < currentIndex;
        const current = index === currentIndex;
        const historyEntry = card.history.find((h) => h.stage === stage);
        const dotColor = current ? ORANGE : completed ? NAVY : SLATE;

        return (
          <View key={stage} style={styles.row}>
            <View style={styles.markerColumn}>
              <View style={[styles.dot, { backgroundColor: dotColor }]} />
              {index < STAGES.length - 1 && (
                <View style={[styles.line, { backgroundColor: completed ? NAVY : SLATE }]} />
              )}
            </View>
            <View style={styles.textColumn}>
              <Text
                style={[
                  styles.stageLabel,
                  current && { color: ORANGE, fontWeight: "700" },
                  !completed && !current && { color: "#94A3B8" },
                ]}
              >
                {t(`stages.${stage}`)}
              </Text>
              {historyEntry ? (
                <Bdi style={styles.timestamp}>{date(historyEntry.at)}</Bdi>
              ) : (
                <Text style={styles.timestampDimmed}>—</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
  row: { flexDirection: "row" },
  markerColumn: { alignItems: "center", width: 24 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  line: { width: 2, flex: 1, minHeight: 28 },
  textColumn: { flex: 1, paddingBottom: 16, paddingStart: 12 },
  stageLabel: { fontSize: 15, fontWeight: "600", color: "#0B1F3B" },
  timestamp: { fontSize: 12, color: "#64748B", marginTop: 2 },
  timestampDimmed: { fontSize: 12, color: "#CBD5E1", marginTop: 2 },
});
