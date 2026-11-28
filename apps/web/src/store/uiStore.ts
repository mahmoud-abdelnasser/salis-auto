import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Stage } from "@salis-auto/shared";

export type Lang = "ar" | "en";
export type Numerals = "latn" | "arab";

interface LanguageState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      lang: "ar",
      setLang: (lang) => set({ lang }),
      toggleLang: () => set({ lang: get().lang === "ar" ? "en" : "ar" }),
    }),
    { name: "salis-auto-lang" },
  ),
);

interface DigitsState {
  numerals: Numerals;
  setNumerals: (numerals: Numerals) => void;
  toggleNumerals: () => void;
}

export const useDigitsStore = create<DigitsState>()(
  persist(
    (set, get) => ({
      numerals: "latn",
      setNumerals: (numerals) => set({ numerals }),
      toggleNumerals: () => set({ numerals: get().numerals === "latn" ? "arab" : "latn" }),
    }),
    { name: "salis-auto-numerals" },
  ),
);

interface BoardUiState {
  selectedCardId: string | null;
  stageFilter: Stage | "ALL";
  searchText: string;
  selectCard: (id: string | null) => void;
  setStageFilter: (stage: Stage | "ALL") => void;
  setSearchText: (text: string) => void;
}

export const useBoardUiStore = create<BoardUiState>((set) => ({
  selectedCardId: null,
  stageFilter: "ALL",
  searchText: "",
  selectCard: (id) => set({ selectedCardId: id }),
  setStageFilter: (stage) => set({ stageFilter: stage }),
  setSearchText: (text) => set({ searchText: text }),
}));
