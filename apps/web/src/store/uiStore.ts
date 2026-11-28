import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Stage } from "@salis-auto/shared";

// Explicitly `window.localStorage`, not the bare `localStorage` global zustand
// defaults to: Node 22.12+ ships its own experimental native `localStorage`
// global, which can shadow jsdom's working one in tests and break silently
// (throws without `--localstorage-file`). Pinning to `window.localStorage`
// guarantees we always get the DOM's storage, in tests and in the browser.
const browserStorage = createJSONStorage(() => window.localStorage);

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
    { name: "salis-auto-lang", storage: browserStorage },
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
    { name: "salis-auto-numerals", storage: browserStorage },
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
