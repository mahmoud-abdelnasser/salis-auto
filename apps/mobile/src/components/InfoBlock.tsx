import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import type { JobCard } from "@salis-auto/shared";
import type { Lang } from "../store/mobileStore";
import { Bdi } from "./Bdi";

export function InfoBlock({ card, lang }: { card: JobCard; lang: Lang }) {
  const { t } = useTranslation();
  const technicianName = lang === "ar" ? card.technicianAr ?? card.technician : card.technician;
  const workshopName = lang === "ar" ? card.workshopAr ?? card.workshop : card.workshop;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.label}>{t("detail.plate")}</Text>
        <Bdi style={styles.value}>{card.plate}</Bdi>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>{t("detail.car")}</Text>
        <Bdi style={styles.value}>
          {card.car.make} {card.car.model} {card.car.year}
        </Bdi>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>{t("detail.workshop")}</Text>
        <Text style={styles.value}>{workshopName}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>{t("detail.technician")}</Text>
        <Text style={styles.value}>{technicianName}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  label: { color: "#64748B", fontSize: 13 },
  value: { color: "#0B1F3B", fontSize: 13, fontWeight: "600" },
});
