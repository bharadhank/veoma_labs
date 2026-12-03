import assert from "node:assert/strict";
import { calculateGstSplit, formatInr, roundMoney } from "../src/lib/finance";

// 1. Paise rounding precision
assert.equal(roundMoney(10.005), 10.01);
assert.equal(roundMoney(199.994), 199.99);

// 2. Intra-state GST split (odd paisa consistency)
const intraOdd = calculateGstSplit(100.05, 18, "INTRA_STATE");
assert.equal(intraOdd.taxTotal, 18.01);
assert.equal(roundMoney(intraOdd.cgstAmount + intraOdd.sgstAmount), intraOdd.taxTotal);
assert.equal(intraOdd.igstAmount, 0);
assert.equal(intraOdd.grandTotal, 118.06);

// 3. Inter-state GST split
const inter = calculateGstSplit(1000, 18, "INTER_STATE");
assert.equal(inter.cgstAmount, 0);
assert.equal(inter.sgstAmount, 0);
assert.equal(inter.igstAmount, 180);
assert.equal(inter.grandTotal, 1180);

// 4. Exempt GST split
const exempt = calculateGstSplit(500, 18, "EXEMPT");
assert.equal(exempt.taxTotal, 0);
assert.equal(exempt.grandTotal, 500);

// 5. INR Formatting
assert.ok(formatInr(124500).includes("1,24,500.00"));

console.log("All finance & GST precision checks passed.");
