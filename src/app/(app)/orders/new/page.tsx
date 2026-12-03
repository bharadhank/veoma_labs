"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Camera, Plus, Trash2 } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { MaterialType, OrderAttachment, OrderItem } from "@/lib/demo-data";
import { calculateGstSplit, formatInr, GstSupplyType, roundMoney } from "@/lib/finance";
import { readAndCompressImage } from "@/lib/image-utils";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  INPUT_CLS,
  LABEL_CLS,
  PageHeader,
} from "@/components/ui";

const MATERIALS: MaterialType[] = ["PLA", "ABS", "PETG", "TPU", "RESIN", "NYLON"];

function NewOrderForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, hydrated, addOrder, saveNewOrderDraft, notify } =
    useDemoStore();

  const hasCalcParams = searchParams.has("part") || searchParams.has("mat");
  const initialName = searchParams.get("part") || "";
  const initialMat = (searchParams.get("mat") as MaterialType) || "PLA";
  const initialQty = Number(searchParams.get("qty") || "1") || 1;
  const initialWeight = Number(searchParams.get("weight") || "0") || 0;
  const initialHours = Number(searchParams.get("hours") || "0") || 0;
  const initialPrice = Number(searchParams.get("price") || "0") || 0;
  const initialCost = Number(searchParams.get("cost") || "0") || 0;

  const savedDraft = !hasCalcParams ? state.newOrderDraft : null;

  const [customerId, setCustomerId] = useState(
    savedDraft?.customerId ?? state.customers[0]?.id ?? ""
  );
  const [workshopId, setWorkshopId] = useState(
    savedDraft?.workshopId ?? state.workshops[0]?.id ?? ""
  );
  const [dueDate, setDueDate] = useState(
    savedDraft?.dueDate ?? new Date().toISOString().slice(0, 10)
  );
  const [discountAmount, setDiscountAmount] = useState(
    savedDraft?.discountAmount ?? 0
  );
  const [shippingCharge, setShippingCharge] = useState(
    savedDraft?.shippingCharge ?? 0
  );
  const [advancePaid, setAdvancePaid] = useState(savedDraft?.advancePaid ?? 0);
  const [notes, setNotes] = useState(savedDraft?.notes ?? "");
  const [attachments, setAttachments] = useState<OrderAttachment[]>(
    savedDraft?.attachments ?? []
  );

  const [items, setItems] = useState<OrderItem[]>(
    savedDraft?.items ?? [
      {
        id: "draft-1",
        itemName: initialName,
        materialType: MATERIALS.includes(initialMat) ? initialMat : "PLA",
        color: "",
        quantity: initialQty,
        weightGrams: initialWeight,
        printHours: initialHours,
        unitPrice: initialPrice,
        unitProdCost: initialCost,
        gstRate: state.settings.defaultGstRate,
      },
    ]
  );

  const selectedCustomer = state.customers.find((c) => c.id === customerId);
  const autoSupplyType: GstSupplyType =
    selectedCustomer?.stateCode &&
    selectedCustomer.stateCode !== state.settings.stateCode
      ? "INTER_STATE"
      : "INTRA_STATE";
  const [gstSupplyType, setGstSupplyType] = useState<GstSupplyType>(
    savedDraft?.gstSupplyType ?? autoSupplyType
  );
  const [restoredCloudDraft, setRestoredCloudDraft] = useState(false);

  // Restore draft if cloud hydration finishes after mount
  useEffect(() => {
    if (!hydrated || restoredCloudDraft) return;
    setRestoredCloudDraft(true);
    if (!hasCalcParams && state.newOrderDraft) {
      const d = state.newOrderDraft;
      setCustomerId(d.customerId || state.customers[0]?.id || "");
      setWorkshopId(d.workshopId || state.workshops[0]?.id || "");
      setDueDate(d.dueDate || new Date().toISOString().slice(0, 10));
      setGstSupplyType(d.gstSupplyType || "INTRA_STATE");
      setDiscountAmount(d.discountAmount || 0);
      setShippingCharge(d.shippingCharge || 0);
      setAdvancePaid(d.advancePaid || 0);
      setNotes(d.notes || "");
      setAttachments(d.attachments || []);
      if (d.items && d.items.length > 0) setItems(d.items);
    } else {
      if (!customerId && state.customers[0]?.id) {
        setCustomerId(state.customers[0].id);
      }
      if (!workshopId && state.workshops[0]?.id) {
        setWorkshopId(state.workshops[0].id);
      }
    }
  }, [
    hydrated,
    restoredCloudDraft,
    hasCalcParams,
    state.newOrderDraft,
    state.customers,
    state.workshops,
    customerId,
    workshopId,
  ]);

  // Persist draft edits automatically so partial orders stay saved
  useEffect(() => {
    if (!hydrated || !restoredCloudDraft) return;
    const hasContent =
      notes.trim() !== "" ||
      discountAmount > 0 ||
      shippingCharge > 0 ||
      advancePaid > 0 ||
      attachments.length > 0 ||
      items.length > 1 ||
      items.some(
        (i) =>
          i.itemName.trim() !== "" ||
          i.weightGrams > 0 ||
          i.printHours > 0 ||
          i.unitPrice > 0
      );
    if (!hasContent) return;
    saveNewOrderDraft({
      customerId,
      workshopId,
      dueDate,
      gstSupplyType,
      discountAmount,
      shippingCharge,
      advancePaid,
      notes,
      items,
      attachments,
    });
  }, [
    hydrated,
    restoredCloudDraft,
    customerId,
    workshopId,
    dueDate,
    gstSupplyType,
    discountAmount,
    shippingCharge,
    advancePaid,
    notes,
    items,
    attachments,
    saveNewOrderDraft,
  ]);

  const subtotal = roundMoney(
    items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0)
  );
  const taxable = roundMoney(Math.max(0, subtotal - discountAmount + shippingCharge));
  const gst = calculateGstSplit(taxable, state.settings.defaultGstRate, gstSupplyType);

  const updateItem = (index: number, patch: Partial<OrderItem>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}`,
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    const added: OrderAttachment[] = [];
    for (const file of files) {
      try {
        const previewUrl = await readAndCompressImage(file);
        added.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          fileName: file.name,
          previewUrl,
          caption: "Reference upload",
          uploadedAt: new Date().toISOString().slice(0, 10),
        });
      } catch {
        notify(`Could not process ${file.name}`, "info");
      }
    }
    if (added.length > 0) {
      setAttachments((prev) => [...prev, ...added]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addOrder({
      customerId,
      workshopId,
      status: "CONFIRMED",
      orderDate: new Date().toISOString().slice(0, 10),
      dueDate,
      gstSupplyType,
      discountAmount,
      shippingCharge,
      items: items.map((item, i) => ({
        ...item,
        id: `oi-${Date.now()}-${i}`,
        itemName: item.itemName.trim() || `3D Printed Part #${i + 1}`,
      })),
      payments:
        advancePaid > 0
          ? [
              {
                id: `pay-${Date.now()}`,
                paymentDate: new Date().toISOString().slice(0, 10),
                amount: advancePaid,
                method: "UPI",
                referenceNo: `ADV-${Date.now().toString().slice(-6)}`,
                notes: "Order creation advance",
              },
            ]
          : [],
      attachments,
      notes: notes.trim() || undefined,
    });
    router.push(`/orders/view?id=${created.id}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Order"
        subtitle="Add customer details, 3D print line items, GST supply type, and reference photos."
        actions={
          <Link href="/orders" className={BTN_SECONDARY}>
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Orders</span>
          </Link>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        {/* Left Form Column (2 cols on desktop, full width on mobile) */}
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <h2 className="mb-4 text-sm font-semibold">Order Metadata</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer" className={LABEL_CLS}>
                  Customer
                </label>
                <select
                  id="customer"
                  value={customerId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setCustomerId(nextId);
                    const c = state.customers.find((x) => x.id === nextId);
                    if (c) {
                      setGstSupplyType(
                        c.stateCode === state.settings.stateCode
                          ? "INTRA_STATE"
                          : "INTER_STATE"
                      );
                    }
                  }}
                  className={INPUT_CLS}
                >
                  {state.customers.length === 0 ? (
                    <option value="">Walk-in / Add customer first</option>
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
                <label htmlFor="workshop" className={LABEL_CLS}>
                  Production Workshop
                </label>
                <select
                  id="workshop"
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
                <label htmlFor="due-date" className={LABEL_CLS}>
                  Due Date
                </label>
                <input
                  id="due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label htmlFor="gst-type" className={LABEL_CLS}>
                  GST Supply Type
                </label>
                <select
                  id="gst-type"
                  value={gstSupplyType}
                  onChange={(e) => setGstSupplyType(e.target.value as GstSupplyType)}
                  className={INPUT_CLS}
                >
                  <option value="INTRA_STATE">Intra-State (CGST + SGST)</option>
                  <option value="INTER_STATE">Inter-State (IGST)</option>
                  <option value="EXEMPT">Exempt / 0% GST</option>
                </select>
              </div>
            </div>
          </section>

          {/* Line Items */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Print Line Items</h2>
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
                  <div className="mb-3 flex items-center justify-between gap-2">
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
                      <label className={LABEL_CLS}>Part / Item Name</label>
                      <input
                        type="text"
                        required
                        value={item.itemName}
                        onChange={(e) =>
                          updateItem(idx, { itemName: e.target.value })
                        }
                        placeholder="e.g. Sensor Housing Rev 2"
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
                      <label className={LABEL_CLS}>Color / Finish</label>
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
                      <label className={LABEL_CLS}>Quantity</label>
                      <input
                        type="number"
                        min={1}
                        required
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
                      <label className={LABEL_CLS}>Print Hours</label>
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
                      <label className={LABEL_CLS}>Unit Price Ex-GST (₹)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        required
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

          {/* Mobile Image Upload & Notes */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
            <h2 className="mb-3 text-sm font-semibold">
              Reference Photos & Production Notes
            </h2>
            <div className="space-y-4">
              <div>
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface-panel)] px-4 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]">
                  <Camera className="h-4 w-4 text-[var(--accent-text)]" />
                  <span>Upload or Capture Part Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                {attachments.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {attachments.map((att) => (
                      <div
                        key={att.id}
                        className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.previewUrl}
                          alt={att.fileName}
                          className="h-24 w-full object-cover"
                        />
                        <div className="truncate px-2 py-1 text-[11px]">
                          {att.fileName}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="order-notes" className={LABEL_CLS}>
                  Production / Tolerance Notes
                </label>
                <textarea
                  id="order-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Infill %, layer height, brass inserts, packaging instructions..."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Order Invoice Summary */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 lg:sticky lg:top-20">
            <h2 className="mb-4 text-sm font-semibold">Invoice Summary</h2>

            <div className="space-y-3">
              <div>
                <label htmlFor="discount" className={LABEL_CLS}>
                  Discount (₹)
                </label>
                <input
                  id="discount"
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
                <label htmlFor="shipping" className={LABEL_CLS}>
                  Shipping / Packaging (₹)
                </label>
                <input
                  id="shipping"
                  type="number"
                  min={0}
                  value={shippingCharge}
                  onChange={(e) =>
                    setShippingCharge(Math.max(0, Number(e.target.value) || 0))
                  }
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor="advance" className={LABEL_CLS}>
                  Advance Collected Today (₹)
                </label>
                <input
                  id="advance"
                  type="number"
                  min={0}
                  value={advancePaid}
                  onChange={(e) =>
                    setAdvancePaid(Math.max(0, Number(e.target.value) || 0))
                  }
                  className={INPUT_CLS}
                />
              </div>
            </div>

            <dl className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Items Subtotal</dt>
                <dd className="font-medium">{formatInr(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">Taxable Amount</dt>
                <dd className="font-medium">{formatInr(gst.taxableAmount)}</dd>
              </div>
              {gstSupplyType === "INTRA_STATE" ? (
                <>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-muted)]">CGST (9%)</dt>
                    <dd>{formatInr(gst.cgstAmount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-muted)]">SGST (9%)</dt>
                    <dd>{formatInr(gst.sgstAmount)}</dd>
                  </div>
                </>
              ) : gstSupplyType === "INTER_STATE" ? (
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-muted)]">IGST (18%)</dt>
                  <dd>{formatInr(gst.igstAmount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--ink-primary)]">
                <dt>Grand Total</dt>
                <dd>{formatInr(gst.grandTotal)}</dd>
              </div>
            </dl>

            <button type="submit" className={`${BTN_PRIMARY} mt-5 w-full`}>
              Create Order
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
          Loading order builder...
        </div>
      }
    >
      <NewOrderForm />
    </Suspense>
  );
}
