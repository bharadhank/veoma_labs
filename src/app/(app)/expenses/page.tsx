"use client";

import React, { useState } from "react";
import { Camera, Plus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { ExpenseCategory, PaymentMethod } from "@/lib/demo-data";
import { formatInr, roundMoney } from "@/lib/finance";
import { readAndCompressImage } from "@/lib/image-utils";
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

const CATEGORIES: ExpenseCategory[] = [
  "ELECTRICITY",
  "RENT",
  "MAINTENANCE",
  "FILAMENT_ADHOC",
  "PACKAGING",
  "SHIPPING",
  "OUTSOURCED_WORK",
  "OTHER",
];

export default function ExpensesPage() {
  const { state, addExpense } = useDemoStore();
  const [open, setOpen] = useState(false);
  const [catFilter, setCatFilter] = useState<"ALL" | ExpenseCategory>("ALL");

  const [title, setTitle] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("MAINTENANCE");
  const [workshopId, setWorkshopId] = useState(state.workshops[0]?.id ?? "");
  const [amountExGst, setAmountExGst] = useState("");
  const [gstAmount, setGstAmount] = useState("0");
  const [isItcEligible, setIsItcEligible] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | undefined>();

  const filtered = state.expenses.filter(
    (e) => catFilter === "ALL" || e.category === catFilter
  );
  const totalOutflow = roundMoney(
    filtered.reduce((acc, e) => acc + e.totalAmount, 0)
  );
  const totalItc = roundMoney(
    filtered
      .filter((e) => e.isItcEligible)
      .reduce((acc, e) => acc + e.gstAmount, 0)
  );

  const handleReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file);
      setReceiptPreviewUrl(compressed);
    } catch {
      // Ignore unreadable image files
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ex = Number(amountExGst) || 0;
    const gst = Number(gstAmount) || 0;
    if (!title.trim() || ex <= 0) return;

    addExpense({
      workshopId,
      expenseDate: new Date().toISOString().slice(0, 10),
      category,
      title: title.trim(),
      vendorName: vendorName.trim() || "Local Vendor",
      amountExGst: ex,
      gstAmount: gst,
      totalAmount: roundMoney(ex + gst),
      isItcEligible: isItcEligible && gst > 0,
      paymentMethod,
      receiptPreviewUrl,
    });

    setTitle("");
    setVendorName("");
    setAmountExGst("");
    setGstAmount("0");
    setReceiptPreviewUrl(undefined);
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Daily Expenses"
        subtitle="Log workshop bills, courier charges, and GST input tax credit receipts."
        actions={
          <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Log Expense</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Filtered Expenses (Inc. GST)"
          value={formatInr(totalOutflow)}
          subtext={`${filtered.length} entries`}
        />
        <StatCard
          label="Eligible GST Input Credit"
          value={formatInr(totalItc)}
          subtext="Claimable in GSTR-3B"
          tone="success"
        />
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <label htmlFor="exp-filter" className={LABEL_CLS}>
            Filter by Category
          </label>
          <select
            id="exp-filter"
            value={catFilter}
            onChange={(e) =>
              setCatFilter(e.target.value as "ALL" | ExpenseCategory)
            }
            className={INPUT_CLS}
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No expenses logged yet"
          description="Record studio electricity, rent, packaging, or maintenance bills with optional receipt photos."
          action={
            <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Log Expense</span>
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
                <th className="px-4 py-3 font-semibold">Date / Ref</th>
                <th className="px-4 py-3 font-semibold">Expense & Vendor</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">ITC</th>
                <th className="px-4 py-3 font-semibold text-right">Ex-GST</th>
                <th className="px-4 py-3 font-semibold text-right">GST</th>
                <th className="px-4 py-3 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((exp) => (
                <tr key={exp.id} className="hover:bg-[var(--surface-panel)]/60">
                  <td className="px-4 py-3.5 text-xs">
                    <div className="font-semibold">{exp.expenseNumber}</div>
                    <div className="text-[var(--ink-muted)]">{exp.expenseDate}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium">{exp.title}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {exp.vendorName} • {exp.paymentMethod}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge>{exp.category.replaceAll("_", " ")}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={exp.isItcEligible ? "success" : "neutral"}>
                      {exp.isItcEligible ? "ITC Eligible" : "Non-ITC"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatInr(exp.amountExGst)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[var(--ink-muted)]">
                    {formatInr(exp.gstAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                    {formatInr(exp.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {filtered.map((exp) => (
          <div
            key={exp.id}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{exp.title}</div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {exp.vendorName} • {exp.expenseDate}
                </div>
              </div>
              <Badge>{exp.category.replaceAll("_", " ")}</Badge>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs tabular-nums">
              <Badge variant={exp.isItcEligible ? "success" : "neutral"}>
                {exp.isItcEligible
                  ? `ITC ${formatInr(exp.gstAmount)}`
                  : "No ITC"}
              </Badge>
              <span className="text-sm font-bold">{formatInr(exp.totalAmount)}</span>
            </div>
          </div>
        ))}
      </div>
        </>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Log Daily Expense"
        description="Quick mobile-friendly entry with optional receipt capture."
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className={LABEL_CLS}>Expense Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. IPA 5L Cleaning Solvent"
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className={INPUT_CLS}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Workshop</label>
              <select
                value={workshopId}
                onChange={(e) => setWorkshopId(e.target.value)}
                className={INPUT_CLS}
              >
                {state.workshops.length === 0 ? (
                  <option value="">Unassigned / Main Studio</option>
                ) : (
                  state.workshops.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Vendor Name</label>
              <input
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className={INPUT_CLS}
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Amount Ex-GST (₹) *</label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={amountExGst}
                onChange={(e) => setAmountExGst(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>GST Amount (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={gstAmount}
                onChange={(e) => setGstAmount(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <label className="flex min-h-10 items-center gap-2.5 text-xs font-medium text-[var(--ink-secondary)]">
            <input
              type="checkbox"
              checked={isItcEligible}
              onChange={(e) => setIsItcEligible(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Eligible for GST Input Tax Credit (valid vendor GSTIN tax invoice)
          </label>

          <div>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface-panel)] px-4 text-xs font-medium hover:bg-[var(--surface-hover)]">
              <Camera className="h-4 w-4 text-[var(--accent-text)]" />
              <span>Attach / Capture Receipt Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleReceipt}
                className="sr-only"
              />
            </label>
            {receiptPreviewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={receiptPreviewUrl}
                alt="Receipt preview"
                className="mt-2 h-24 w-36 rounded-lg border border-[var(--border-subtle)] object-cover"
              />
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={BTN_SECONDARY}
            >
              Cancel
            </button>
            <button type="submit" className={BTN_PRIMARY}>
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
