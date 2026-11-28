import { describe, expect, it } from "vitest";
import { normalizePlateText, normalizeSearchText } from "./normalizeSearchText";

describe("normalizeSearchText", () => {
  it("normalizes alef variants to bare alef", () => {
    expect(normalizeSearchText("أحمد إبراهيم آمنة")).toBe("احمد ابراهيم امنه");
    expect(normalizeSearchText("أحمد")).toBe("احمد");
  });

  it("normalizes ta marbuta and alef maqsura", () => {
    expect(normalizeSearchText("فاطمة")).toBe("فاطمه");
    expect(normalizeSearchText("موسى")).toBe("موسي");
  });

  it("strips tatweel and diacritics", () => {
    expect(normalizeSearchText("مـــحـــمد")).toBe("محمد");
    expect(normalizeSearchText("مُحَمَّد")).toBe("محمد");
  });

  it("converts Arabic-Indic and Persian digits to Western", () => {
    expect(normalizeSearchText("٤٥٢١")).toBe("4521");
    expect(normalizeSearchText("۴۵۲۱")).toBe("4521");
  });

  it("matches plates with and without spaces", () => {
    const plate = "أ ب د 4521";
    expect(normalizePlateText(plate)).toBe(normalizePlateText("ابد4521"));
  });

  it("collapses whitespace and lowercases", () => {
    expect(normalizeSearchText("  Mohammed   Alotaibi  ")).toBe("mohammed alotaibi");
  });
});
