import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Lang = "ar" | "en";

interface LanguageState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

/**
 * Persisted so the language survives the reload that changing RTL direction
 * requires on React Native (see DirectionGate / README "known pitfalls").
 */
export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      lang: "ar",
      setLang: (lang) => set({ lang }),
    }),
    { name: "salis-auto-mobile-lang", storage: createJSONStorage(() => AsyncStorage) },
  ),
);

interface DemoCardState {
  cardId: string;
  setCardId: (id: string) => void;
}

/** There is no login (see PRD section 10); a small dev menu switches between demo cards. */
export const useDemoCardStore = create<DemoCardState>((set) => ({
  cardId: "jc_1042",
  setCardId: (id) => set({ cardId: id }),
}));
