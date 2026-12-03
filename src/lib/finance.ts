export type GstSupplyType = "INTRA_STATE" | "INTER_STATE" | "EXEMPT";

/**
 * Round to 2 decimal places using exact half-up integer paise rounding
 * to prevent floating-point drift across financial calculations.
 */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Format a numeric value as Indian Rupees (INR) using en-IN grouping.
 */
export function formatInr(
  value: number | string | { toString(): string } | null | undefined,
  options?: { compact?: boolean }
): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "₹0.00";

  if (options?.compact && Math.abs(num) >= 100000) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(num);
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export interface GstSplit {
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  taxTotal: number;
  grandTotal: number;
}

/**
 * Compute GST split deterministically in paise so CGST + SGST === taxTotal.
 */
export function calculateGstSplit(
  taxableAmount: number,
  gstRatePct: number,
  supplyType: GstSupplyType
): GstSplit {
  const cleanTaxable = roundMoney(Math.max(0, taxableAmount));
  if (supplyType === "EXEMPT" || gstRatePct <= 0) {
    return {
      taxableAmount: cleanTaxable,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      taxTotal: 0,
      grandTotal: cleanTaxable,
    };
  }

  const taxTotal = roundMoney((cleanTaxable * gstRatePct) / 100);

  if (supplyType === "INTER_STATE") {
    return {
      taxableAmount: cleanTaxable,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: taxTotal,
      taxTotal,
      grandTotal: roundMoney(cleanTaxable + taxTotal),
    };
  }

  // INTRA_STATE: split into CGST and SGST, assigning any odd paisa consistently to CGST
  const totalPaise = Math.round(taxTotal * 100);
  const sgstPaise = Math.floor(totalPaise / 2);
  const cgstPaise = totalPaise - sgstPaise;

  return {
    taxableAmount: cleanTaxable,
    cgstAmount: cgstPaise / 100,
    sgstAmount: sgstPaise / 100,
    igstAmount: 0,
    taxTotal,
    grandTotal: roundMoney(cleanTaxable + taxTotal),
  };
}
