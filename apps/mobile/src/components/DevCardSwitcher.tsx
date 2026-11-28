import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { STAGES, type JobCard } from "@salis-auto/shared";

interface Props {
  cards: JobCard[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Dev-only menu (no login exists): lets the recording show every stage. */
export function DevCardSwitcher({ cards, selectedId, onSelect }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={styles.trigger}>
        <Text style={styles.triggerText}>{t("mobile.devMenu")}</Text>
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={styles.sheet}>
          <Text style={styles.hint}>{t("mobile.devMenuHint")}</Text>
          {STAGES.map((stage) => (
            <View key={stage}>
              <Text style={styles.stageHeading}>{t(`stages.${stage}`)}</Text>
              {cards
                .filter((c) => c.stage === stage)
                .map((card) => (
                  <Pressable
                    key={card.id}
                    onPress={() => {
                      onSelect(card.id);
                      setOpen(false);
                    }}
                    style={[styles.cardRow, card.id === selectedId && styles.cardRowSelected]}
                  >
                    <Text style={styles.cardRowText}>
                      {card.jobNumber} · {card.customer.nameEn}
                    </Text>
                  </Pressable>
                ))}
            </View>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { padding: 8, alignSelf: "flex-end" },
  triggerText: { color: "#0A5ED7", fontSize: 13, fontWeight: "600" },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    backgroundColor: "#fff",
    borderTopStartRadius: 16,
    borderTopEndRadius: 16,
    padding: 16,
    maxHeight: "70%",
  },
  hint: { color: "#64748B", fontSize: 13, marginBottom: 10 },
  stageHeading: { fontWeight: "700", color: "#0B1F3B", marginTop: 10, marginBottom: 4 },
  cardRow: { paddingVertical: 8, paddingHorizontal: 6, borderRadius: 6 },
  cardRowSelected: { backgroundColor: "#DBEAFE" },
  cardRowText: { color: "#0B1F3B", fontSize: 13 },
});
