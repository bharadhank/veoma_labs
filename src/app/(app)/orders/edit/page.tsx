"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { MaterialType, Order, OrderItem } from "@/lib/demo-data";
import { calculateGstSplit, formatInr, GstSupplyType, roundMoney } from "@/lib/finance";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  INPUT_CLS,
  LABEL_CLS,
  PageHeader,
} from "@/components/ui";

const MATERIALS: MaterialType[] = ["PLA", "ABS", "PETG", "TPU", "RESIN", "NYLON"];

function EditOrderInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id") ?? "";
  const { state, hydrated } = useDemoStore();

  const existing = state.orders.find((o) => o.id === orderId);

  if (!hydrated && !existing) {
    return (
      <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
        Loading saved order details...
      </div>
    );
  }

  if (!existing) {
    return (
      <EmptyState
        title="Order not found"
        description="Unable to locate this order for editing."
        action={
          <Link href="/orders" className={BTN_PRIMARY}>
            Back to Orders
          </Link>
        }
      />
    );
  }

  return <EditOrderForm key={existing.id} existing={existing} />;
}

function EditOrderForm({ existing }: { existing: Order }) {
  const router = useRouter();
  const { state, updateOrder } = useDemoStore();

  const [customerId, setCustomerId] = useState(existing.customerId);
  const [workshopId, setWorkshopId] = useState(existing.workshopId);
  const [dueDate, setDueDate] = useState(existing.dueDate);
  const [gstSupplyType, setGstSupplyType] = useState<GstSupplyType>(
    existing.gstSupplyType
  );
  const [discountAmount, setDiscountAmount] = useState(
    existing.discountAmount
  );
  const [shippingCharge, setShippingCharge] = useState(
    existing.shippingCharge
  );
  const [notes, setNotes] = useState(existing.notes ?? "");
  const [items, setItems] = useState<OrderItem[]>(existing.items);

  const subtotal = roundMoney(
    items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0)
  );
  const taxable = roundMoney(
    Math.max(0, subtotal - discountAmount + shippingCharge)
  );
  const gst = calculateGstSplit(
    taxable,
    state.settings.defaultGstRate,
    gstSupplyType
  );

  const updateItem = (index: number, patch: Partial<OrderItem>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `oi-${Date.now()}`,
        itemName: "",
        materialType: "PLA",
        color: "Natural",
        quantity: 1,
        weightGrams: 50,
        printHours: 2,
        unitPrice: 500,
        unitProdCost: 220,
        gstRate: state.settings.defaultGstRate,
      },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrder(existing.id, {
      customerId,
      workshopId,
      dueDate,
      gstSupplyType,
      discountAmount,
      shippingCharge,
      items,
      notes: notes.trim() || undefined,
    });
    router.push(`/orders/view?id=${existing.id}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit ${existing.orderNumber}`}
        subtitle="Modify line items, workshop allocation, GST supply type, or charges."
        actions={
          <Link href={`/orders/view?id=${existing.id}`} className={BTN_SECONDARY}>
            <ArrowLeft className="h-4 w-4" />
            <span>Cancel</span>
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <h2 className="mb-4 text-sm font-semibold">Order Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Customer</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className={INPUT_CLS}
                >
                  {state.customers.length === 0 ? (
                    <option value="">Walk-in Customer</option>
                  ) : (
                    state.customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName ? `${c.companyName} (${c.name})` : c.name}
                      </option>
                    ))
                  )}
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
                    <option value="">Unassigned</option>
                  ) : (
                    state.workshops.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.code} — {w.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>GST Supply Type</label>
                <select
                  value={gstSupplyType}
                  onChange={(e) =>
                    setGstSupplyType(e.target.value as GstSupplyType)
                  }
                  className={INPUT_CLS}
                >
                  <option value="INTRA_STATE">Intra-State (CGST + SGST)</option>
                  <option value="INTER_STATE">Inter-State (IGST)</option>
                  <option value="EXEMPT">Exempt / 0% GST</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Line Items</h2>
              <button
                type="button"
                onClick={addItemRow}
                className={BTN_SECONDARY}
              >
                <Plus className="h-4 w-4" />
                <span>Add Item</span>
              </button>
            </div>
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3.5 sm:p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                      Item #{idx + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        aria-label={`Remove item ${idx + 1}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2">
                      <label className={LABEL_CLS}>Part Name</label>
                      <input
                        type="text"
                        required
                        value={item.itemName}
                        onChange={(e) =>
                          updateItem(idx, { itemName: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Material</label>
                      <select
                        value={item.materialType}
                        onChange={(e) =>
                          updateItem(idx, {
                            materialType: e.target.value as MaterialType,
                          })
                        }
                        className={INPUT_CLS}
                      >
                        {MATERIALS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Color</label>
                      <input
                        type="text"
                        value={item.color}
                        onChange={(e) =>
                          updateItem(idx, { color: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Qty</label>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(idx, {
                            quantity: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Weight (g)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.1"
                        value={item.weightGrams}
                        onChange={(e) =>
                          updateItem(idx, {
                            weightGrams: Number(e.target.value) || 0,
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Hours</label>
                      <input
                        type="number"
                        min={0}
                        step="0.1"
                        value={item.printHours}
                        onChange={(e) =>
                          updateItem(idx, {
                            printHours: Number(e.target.value) || 0,
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLS}>Unit Price (₹)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(idx, {
                            unitPrice: Number(e.target.value) || 0,
                          })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <label className={LABEL_CLS}>Production Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-3 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </section>
        </div>

        <div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 lg:sticky lg:top-20">
            <h2 className="mb-4 text-sm font-semibold">Updated Totals</h2>
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={discountAmount}
                  onChange={(e) =>
                    setDiscountAmount(Math.max(0, Number(e.target.value) || 0))
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Shipping (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={shippingCharge}
                  onChange={(e) =>
                    setShippingCharge(Math.max(0, Number(e.target.value) || 0))
                  }
                  className={INPUT_CLS}
                />
              </div>
            </div>
            <dl className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Taxable</dt>
                <dd>{formatInr(gst.taxableAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Total Tax</dt>
                <dd>{formatInr(gst.taxTotal)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold">
                <dt>Grand Total</dt>
                <dd>{formatInr(gst.grandTotal)}</dd>
              </div>
            </dl>
            <button type="submit" className={`${BTN_PRIMARY} mt-5 w-full`}>
              <Save className="h-4 w-4" />
              <span>Save Order Changes</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function EditOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
          Loading order editor...
        </div>
      }
    >
      <EditOrderInner />
    </Suspense>
  );
}
