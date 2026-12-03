"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookmarkPlus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { MaterialType } from "@/lib/demo-data";
import { formatInr, roundMoney } from "@/lib/finance";
import {
  Badge,
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  INPUT_CLS,
  LABEL_CLS,
  PageHeader,
} from "@/components/ui";
import { HorizontalBreakdown } from "@/components/charts";

export default function CalculatorPage() {
  const { state, saveEstimate, notify } = useDemoStore();

  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType>("PLA");
  const profile =
    state.materials.find((m) => m.materialType === selectedMaterial) ??
    state.materials[0];

  const [partName, setPartName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [weightGrams, setWeightGrams] = useState(0);
  const [printTimeHours, setPrintTimeHours] = useState(0);
  const [costPerKg, setCostPerKg] = useState(profile.costPerKg);
  const [wastagePct, setWastagePct] = useState(profile.defaultWastagePct);
  const [powerWatts, setPowerWatts] = useState(profile.avgPowerWatts);
  const [electricityRate, setElectricityRate] = useState(
    state.settings.defaultElectricityRate
  );
  const [machineRatePerHr, setMachineRatePerHr] = useState(
    profile.machineRatePerHour
  );
  const [laborHours, setLaborHours] = useState(0);
  const [laborRatePerHr, setLaborRatePerHr] = useState(
    state.settings.defaultLaborRatePerHr
  );
  const [packagingPerOrder, setPackagingPerOrder] = useState(0);
  const [marginPct, setMarginPct] = useState(profile.defaultMarginPct);
  const [gstRate, setGstRate] = useState(state.settings.defaultGstRate);

  const selectPreset = (mat: MaterialType) => {
    setSelectedMaterial(mat);
    const p = state.materials.find((m) => m.materialType === mat);
    if (p) {
      setCostPerKg(p.costPerKg);
      setWastagePct(p.defaultWastagePct);
      setPowerWatts(p.avgPowerWatts);
      setMachineRatePerHr(p.machineRatePerHour);
      setMarginPct(p.defaultMarginPct);
    }
  };

  // Calculations (unit & batch)
  const totalGrams = weightGrams * quantity;
  const totalHours = printTimeHours * quantity;
  const materialCost = roundMoney((totalGrams / 1000) * costPerKg);
  const wastageCost = roundMoney(materialCost * (wastagePct / 100));
  const electricityCost = roundMoney(
    (powerWatts / 1000) * totalHours * electricityRate
  );
  const machineCost = roundMoney(totalHours * machineRatePerHr);
  const laborCost = roundMoney(laborHours * laborRatePerHr);
  const totalProdCost = roundMoney(
    materialCost +
      wastageCost +
      electricityCost +
      machineCost +
      laborCost +
      packagingPerOrder
  );

  const unitProdCost = roundMoney(totalProdCost / Math.max(1, quantity));
  const sellingExGst = roundMoney(totalProdCost * (1 + marginPct / 100));
  const unitSellingExGst = roundMoney(sellingExGst / Math.max(1, quantity));
  const gstAmount = roundMoney(sellingExGst * (gstRate / 100));
  const finalPriceIncGst = roundMoney(sellingExGst + gstAmount);
  const profit = roundMoney(sellingExGst - totalProdCost);

  const orderHref = `/orders/new?part=${encodeURIComponent(partName)}&mat=${selectedMaterial}&qty=${quantity}&weight=${weightGrams}&hours=${printTimeHours}&price=${unitSellingExGst}&cost=${unitProdCost}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Production Cost Calculator"
        subtitle="Real-time 3D printing cost, margin, and GST quote estimator for PLA, ABS, PETG, TPU, and Resin."
      />

      {/* Material Preset Selector */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {state.materials.map((mat) => {
          const active = selectedMaterial === mat.materialType;
          return (
            <button
              key={mat.id}
              type="button"
              onClick={() => selectPreset(mat.materialType)}
              className={`min-h-[60px] rounded-xl border p-3 text-left transition-colors ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-panel)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--ink-primary)]">
                  {mat.materialType}
                </span>
                <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                  {formatInr(mat.costPerKg)}/kg
                </span>
              </div>
              <div className="mt-1 truncate text-xs text-[var(--ink-muted)]">
                {mat.displayName}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Inputs */}
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <h2 className="mb-4 text-sm font-semibold">Part & Print Parameters</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <label htmlFor="calc-part" className={LABEL_CLS}>
                  Part Name
                </label>
                <input
                  id="calc-part"
                  type="text"
                  value={partName}
                  onChange={(e) => setPartName(e.target.value)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor="calc-qty" className={LABEL_CLS}>
                  Quantity (Units)
                </label>
                <input
                  id="calc-qty"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Number(e.target.value) || 1))
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor="calc-wt" className={LABEL_CLS}>
                  Weight per Unit (g)
                </label>
                <input
                  id="calc-wt"
                  type="number"
                  min={0}
                  step="0.1"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor="calc-hrs" className={LABEL_CLS}>
                  Print Time / Unit (hrs)
                </label>
                <input
                  id="calc-hrs"
                  type="number"
                  min={0}
                  step="0.1"
                  value={printTimeHours}
                  onChange={(e) =>
                    setPrintTimeHours(Number(e.target.value) || 0)
                  }
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <h2 className="mb-4 text-sm font-semibold">
              Material, Energy & Overhead Rates
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={LABEL_CLS}>Filament Cost (₹/kg)</label>
                <input
                  type="number"
                  min={0}
                  value={costPerKg}
                  onChange={(e) => setCostPerKg(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Failure / Wastage (%)</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={wastagePct}
                  onChange={(e) => setWastagePct(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Printer Power (Watts)</label>
                <input
                  type="number"
                  min={0}
                  value={powerWatts}
                  onChange={(e) => setPowerWatts(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Electricity Tariff (₹/kWh)</label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={electricityRate}
                  onChange={(e) =>
                    setElectricityRate(Number(e.target.value) || 0)
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Machine Rate (₹/hr)</label>
                <input
                  type="number"
                  min={0}
                  value={machineRatePerHr}
                  onChange={(e) =>
                    setMachineRatePerHr(Number(e.target.value) || 0)
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Labor Hours (Batch)</label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={laborHours}
                  onChange={(e) => setLaborHours(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Labor Rate (₹/hr)</label>
                <input
                  type="number"
                  min={0}
                  value={laborRatePerHr}
                  onChange={(e) =>
                    setLaborRatePerHr(Number(e.target.value) || 0)
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Packaging (₹ Batch)</label>
                <input
                  type="number"
                  min={0}
                  value={packagingPerOrder}
                  onChange={(e) =>
                    setPackagingPerOrder(Number(e.target.value) || 0)
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Markup Margin (%)</label>
                <input
                  type="number"
                  min={0}
                  value={marginPct}
                  onChange={(e) => setMarginPct(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>GST Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value) || 0)}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Live Quote Output */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 lg:sticky lg:top-20">
            <h2 className="mb-4 text-sm font-semibold">Cost & Quote Breakdown</h2>

            <HorizontalBreakdown
              items={[
                {
                  label: "Material + Wastage",
                  value: materialCost + wastageCost,
                  formattedValue: formatInr(materialCost + wastageCost),
                  colorClass: "bg-[var(--accent)]",
                },
                {
                  label: "Machine Depreciation",
                  value: machineCost,
                  formattedValue: formatInr(machineCost),
                  colorClass: "bg-[var(--success)]",
                },
                {
                  label: "Electricity",
                  value: electricityCost,
                  formattedValue: formatInr(electricityCost),
                  colorClass: "bg-[var(--warning)]",
                },
                {
                  label: "Labor & Packaging",
                  value: laborCost + packagingPerOrder,
                  formattedValue: formatInr(laborCost + packagingPerOrder),
                  colorClass: "bg-sky-500",
                },
              ]}
            />

            <dl className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Total Production Cost</dt>
                <dd className="font-semibold">{formatInr(totalProdCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Cost per Unit</dt>
                <dd>{formatInr(unitProdCost)}</dd>
              </div>
              <div className="flex justify-between text-[var(--success)]">
                <dt>Estimated Gross Profit</dt>
                <dd className="font-semibold">{formatInr(profit)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2">
                <dt className="text-[var(--ink-muted)]">Quote Ex-GST</dt>
                <dd className="font-semibold">{formatInr(sellingExGst)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Unit Price Ex-GST</dt>
                <dd className="font-semibold">{formatInr(unitSellingExGst)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">GST ({gstRate}%)</dt>
                <dd>{formatInr(gstAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--ink-primary)]">
                <dt>Final Quote Inc. GST</dt>
                <dd>{formatInr(finalPriceIncGst)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  if (weightGrams <= 0 && printTimeHours <= 0) {
                    notify(
                      "Enter part weight or print hours before saving a quote",
                      "info"
                    );
                    return;
                  }
                  saveEstimate({
                    partName: partName.trim() || "Untitled Estimate",
                    materialType: selectedMaterial,
                    quantity,
                    weightGrams,
                    printTimeHours,
                    totalProdCost,
                    unitSellingExGst,
                    finalPriceIncGst,
                  });
                }}
                className={`${BTN_SECONDARY} w-full`}
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>Save Quote</span>
              </button>
              <Link href={orderHref} className={`${BTN_PRIMARY} w-full`}>
                <span>Convert to Order</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Quotes History */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-semibold">
          Saved Material Quotes (PLA, ABS, PETG, TPU)
        </h2>
        {state.savedEstimates.length === 0 ? (
          <EmptyState
            title="No saved quotes yet"
            description="Enter part weight and print time above, then click Save Quote to store estimates here."
          />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                <th className="pb-2.5 font-medium">Quote #</th>
                <th className="pb-2.5 font-medium">Part</th>
                <th className="pb-2.5 font-medium">Material</th>
                <th className="pb-2.5 font-medium text-right">Batch</th>
                <th className="pb-2.5 font-medium text-right">Prod Cost</th>
                <th className="pb-2.5 font-medium text-right">Unit Ex-GST</th>
                <th className="pb-2.5 font-medium text-right">Quote Inc. GST</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {state.savedEstimates.map((est) => (
                <tr key={est.id}>
                  <td className="py-3 font-mono text-xs font-semibold">
                    {est.estimateNumber}
                  </td>
                  <td className="py-3 font-medium">{est.partName}</td>
                  <td className="py-3">
                    <Badge variant="info">{est.materialType}</Badge>
                  </td>
                  <td className="py-3 text-right tabular-nums text-xs text-[var(--ink-muted)]">
                    {est.quantity} pcs • {est.weightGrams}g • {est.printTimeHours}h
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {formatInr(est.totalProdCost)}
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {formatInr(est.unitSellingExGst)}
                  </td>
                  <td className="py-3 text-right font-semibold tabular-nums">
                    {formatInr(est.finalPriceIncGst)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 md:hidden">
          {state.savedEstimates.map((est) => (
            <div
              key={est.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 text-xs tabular-nums"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{est.partName}</span>
                <Badge variant="info">{est.materialType}</Badge>
              </div>
              <div className="mt-1 text-[var(--ink-muted)]">
                {est.estimateNumber} • {est.quantity} pcs × {est.weightGrams}g
              </div>
              <div className="mt-2 flex justify-between font-semibold">
                <span>Cost: {formatInr(est.totalProdCost)}</span>
                <span>Quote: {formatInr(est.finalPriceIncGst)}</span>
              </div>
            </div>
          ))}
        </div>
          </>
        )}
      </section>
    </div>
  );
}
