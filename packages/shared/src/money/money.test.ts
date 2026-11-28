import { describe, expect, it } from "vitest";
import { computeTotals, formatMoney, vat } from "./money";
import type { ServiceLine } from "../domain/schemas";

function line(qty: number, unitPriceHalalas: number): ServiceLine {
  return {
    id: "l1",
    descriptionAr: "بند",
    descriptionEn: "Line",
    type: "PART",
    qty,
    unitPriceHalalas,
  };
}

describe("money", () => {
  it("computes the sample card totals exactly", () => {
    const lines = [line(1, 45000)];
    const totals = computeTotals(lines);
    expect(totals.subtotal).toBe(45000);
    expect(totals.vat).toBe(6750);
    expect(totals.total).toBe(51750);
  });

  it("rounds VAT half up on edge halalas values", () => {
    expect(vat(1)).toBe(0); // floor((15+50)/100) = floor(0.65) = 0
    expect(vat(5)).toBe(1); // floor((75+50)/100) = floor(1.25) = 1
    expect(vat(10)).toBe(2); // floor((150+50)/100) = floor(2) = 2
  });

  it("formats money in English with Western digits", () => {
    expect(formatMoney(45000, { lang: "en" })).toBe("SAR 450.00");
    expect(formatMoney(6750, { lang: "en" })).toBe("SAR 67.50");
    expect(formatMoney(51750, { lang: "en" })).toBe("SAR 517.50");
  });

  it("formats money in Arabic with Arabic-Indic digits", () => {
    expect(formatMoney(45000, { lang: "ar", numerals: "arab" })).toBe("٤٥٠٫٠٠ ر.س");
    expect(formatMoney(6750, { lang: "ar", numerals: "arab" })).toBe("٦٧٫٥٠ ر.س");
    expect(formatMoney(51750, { lang: "ar", numerals: "arab" })).toBe("٥١٧٫٥٠ ر.س");
  });

  it("formats with Western digits in Arabic when requested", () => {
    expect(formatMoney(51750, { lang: "ar", numerals: "latn" })).toBe("517.50 ر.س");
  });

  it("formats zero", () => {
    expect(formatMoney(0, { lang: "en" })).toBe("SAR 0.00");
  });

  it("groups thousands", () => {
    expect(formatMoney(123456, { lang: "en" })).toBe("SAR 1,234.56");
    expect(formatMoney(123456, { lang: "ar", numerals: "arab" })).toBe("١٬٢٣٤٫٥٦ ر.س");
  });

  it("handles negative values", () => {
    expect(formatMoney(-51750, { lang: "en" })).toBe("-SAR 517.50");
  });
});
