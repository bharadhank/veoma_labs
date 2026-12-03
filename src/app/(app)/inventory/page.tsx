"use client";

import React, { useState } from "react";
import { ArrowDownUp, Plus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { InventoryItem } from "@/lib/demo-data";
import { formatInr } from "@/lib/finance";
import {
  Badge,
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  INPUT_CLS,
  LABEL_CLS,
  Modal,
  PageHeader,
  StatCard,
} from "@/components/ui";

export default function InventoryPage() {
  const { state, addInventoryItem, adjustInventoryStock } = useDemoStore();
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [txType, setTxType] = useState<"IN" | "OUT">("IN");
  const [qty, setQty] = useState("1000");
  const [reason, setReason] = useState("Spool restock");

  const [addOpen, setAddOpen] = useState(false);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] =
    useState<InventoryItem["category"]>("FILAMENT");
  const [brand, setBrand] = useState("");
  const [unit, setUnit] = useState("grams");
  const [currentStock, setCurrentStock] = useState("1000");
  const [reorderLevel, setReorderLevel] = useState("500");
  const [unitCost, setUnitCost] = useState("1.2");

  const lowStockItems = state.inventory.filter(
    (i) => i.currentStock <= i.reorderLevel
  );
  const totalValue = state.inventory.reduce(
    (acc, i) => acc + i.currentStock * i.unitCost,
    0
  );

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) return;
    addInventoryItem({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      brand: brand.trim() || "Generic",
      unit: unit.trim() || "grams",
      currentStock: Number(currentStock) || 0,
      reorderLevel: Number(reorderLevel) || 0,
      unitCost: Number(unitCost) || 0,
      workshopId: state.workshops[0]?.id ?? "",
    });
    setSku("");
    setName("");
    setBrand("");
    setAddOpen(false);
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const num = Math.abs(Number(qty) || 0);
    if (num <= 0) return;
    adjustInventoryStock(
      selectedItem.id,
      txType === "IN" ? num : -num,
      reason.trim() ||
        (txType === "IN" ? "Stock purchase" : "Print consumption")
    );
    setSelectedItem(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory"
        subtitle="Filament spools, SLA resin, nozzles, and stock ledger adjustments."
        actions={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className={BTN_PRIMARY}
          >
            <Plus className="h-4 w-4" />
            <span>Add Item</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Tracked SKUs"
          value={String(state.inventory.length)}
          subtext="Across all workshops"
        />
        <StatCard
          label="Stock Valuation"
          value={formatInr(totalValue)}
          subtext="At weighted unit cost"
        />
        <StatCard
          label="Low-Stock Alerts"
          value={String(lowStockItems.length)}
          subtext="At or below reorder threshold"
          tone={lowStockItems.length > 0 ? "danger" : "success"}
        />
      </div>

      {state.inventory.length === 0 ? (
        <EmptyState
          title="No inventory items yet"
          description="Add filament spools, resins, spare nozzles, or packaging items to track stock levels."
          action={
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className={BTN_PRIMARY}
            >
              <Plus className="h-4 w-4" />
              <span>Add Inventory Item</span>
            </button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] text-xs text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">SKU / Item</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      In Stock
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Reorder At
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Unit Cost
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Adjust
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {state.inventory.map((item) => {
                    const low = item.currentStock <= item.reorderLevel;
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[var(--surface-panel)]/60"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-semibold">{item.name}</div>
                          <div className="font-mono text-xs text-[var(--ink-muted)]">
                            {item.sku} • {item.brand}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge>{item.category}</Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={low ? "danger" : "success"}>
                            {low ? "Reorder Needed" : "Healthy"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                          {item.currentStock.toLocaleString("en-IN")}{" "}
                          {item.unit}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums text-[var(--ink-muted)]">
                          {item.reorderLevel.toLocaleString("en-IN")}{" "}
                          {item.unit}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums">
                          {formatInr(item.unitCost)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedItem(item);
                              setTxType("IN");
                              setQty(item.unit === "pcs" ? "5" : "1000");
                            }}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium hover:bg-[var(--surface-hover)]"
                          >
                            <ArrowDownUp className="h-3.5 w-3.5" />
                            <span>Adjust</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {state.inventory.map((item) => {
              const low = item.currentStock <= item.reorderLevel;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{item.name}</div>
                      <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {item.sku} • {item.brand}
                      </div>
                    </div>
                    <Badge variant={low ? "danger" : "success"}>
                      {low ? "Low" : "OK"}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs tabular-nums">
                    <span>
                      Stock:{" "}
                      <strong>
                        {item.currentStock.toLocaleString("en-IN")} {item.unit}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedItem(item);
                        setTxType("IN");
                        setQty(item.unit === "pcs" ? "5" : "1000");
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[var(--border-strong)] px-3 font-medium"
                    >
                      <ArrowDownUp className="h-3.5 w-3.5" />
                      <span>Adjust</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Inventory Item"
      >
        <form onSubmit={handleAddItem} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>SKU *</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="FIL-PLA-01"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Item Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="PLA Black 1kg Spool"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as InventoryItem["category"])
                }
                className={INPUT_CLS}
              >
                <option value="FILAMENT">FILAMENT</option>
                <option value="RESIN">RESIN</option>
                <option value="SPARE_PART">SPARE_PART</option>
                <option value="PACKAGING">PACKAGING</option>
                <option value="CONSUMABLE">CONSUMABLE</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="grams / ml / pcs"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Opening Stock</label>
              <input
                type="number"
                min="0"
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Reorder Threshold</label>
              <input
                type="number"
                min="0"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Unit Cost (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className={BTN_SECONDARY}
            >
              Cancel
            </button>
            <button type="submit" className={BTN_PRIMARY}>
              Save Item
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={`Adjust Stock — ${selectedItem?.name ?? ""}`}
        description={`Current stock: ${selectedItem?.currentStock ?? 0} ${selectedItem?.unit ?? ""}`}
      >
        <form onSubmit={handleAdjust} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTxType("IN")}
              className={`min-h-11 rounded-lg border text-sm font-medium ${
                txType === "IN"
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-panel)]"
              }`}
            >
              + Stock In
            </button>
            <button
              type="button"
              onClick={() => setTxType("OUT")}
              className={`min-h-11 rounded-lg border text-sm font-medium ${
                txType === "OUT"
                  ? "border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-panel)]"
              }`}
            >
              - Consume / Waste
            </button>
          </div>
          <div>
            <label className={LABEL_CLS}>
              Quantity ({selectedItem?.unit})
            </label>
            <input
              type="number"
              min="1"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Reason / Reference</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className={BTN_SECONDARY}
            >
              Cancel
            </button>
            <button type="submit" className={BTN_PRIMARY}>
              Update Ledger
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
