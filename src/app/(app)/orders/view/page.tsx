"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  FileText,
  ImagePlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals, OrderStatus, PaymentMethod } from "@/lib/demo-data";
import { formatInr } from "@/lib/finance";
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
} from "@/components/ui";

const ORDER_STATUSES: OrderStatus[] = [
  "CONFIRMED",
  "IN_PRODUCTION",
  "POST_PROCESSING",
  "QUALITY_CHECK",
  "READY",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
];

function OrderDetailsInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id") ?? "";
  const {
    state,
    hydrated,
    updateOrder,
    updateOrderStatus,
    recordOrderPayment,
    notify,
  } = useDemoStore();
  const [payOpen, setPayOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("UPI");
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");

  const order = state.orders.find((o) => o.id === orderId);
  if (!hydrated && !order) {
    return (
      <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
        Loading saved order details...
      </div>
    );
  }
  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        description="The requested order ID does not exist in the current workspace."
        action={
          <Link href="/orders" className={BTN_PRIMARY}>
            Back to Orders
          </Link>
        }
      />
    );
  }

  const customer = state.customers.find((c) => c.id === order.customerId);
  const workshop = state.workshops.find((w) => w.id === order.workshopId);
  const totals = computeOrderTotals(order);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(payAmount);
    if (!amount || amount <= 0) return;
    recordOrderPayment(order.id, {
      paymentDate: new Date().toISOString().slice(0, 10),
      amount,
      method: payMethod,
      referenceNo: payRef.trim() || `REF-${Date.now().toString().slice(-6)}`,
      notes: payNotes.trim() || undefined,
    });
    setPayAmount("");
    setPayRef("");
    setPayNotes("");
    setPayOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={order.orderNumber}
        subtitle={`Invoice ${order.invoiceNumber} • Order Date ${order.orderDate} • Due ${order.dueDate}`}
        actions={
          <>
            <Link href="/orders" className={BTN_SECONDARY}>
              <ArrowLeft className="h-4 w-4" />
              <span>All Orders</span>
            </Link>
            <Link href={`/orders/edit?id=${order.id}`} className={BTN_SECONDARY}>
              <Pencil className="h-4 w-4" />
              <span>Edit Order</span>
            </Link>
            <button
              type="button"
              onClick={() => setInvoiceOpen(true)}
              className={BTN_SECONDARY}
            >
              <FileText className="h-4 w-4" />
              <span>Tax Invoice</span>
            </button>
            {totals.balanceDue > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPayAmount(String(totals.balanceDue));
                  setPayOpen(true);
                }}
                className={BTN_PRIMARY}
              >
                <CreditCard className="h-4 w-4" />
                <span>Record Payment</span>
              </button>
            )}
          </>
        }
      />

      {/* Status & Summary Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            Customer & Workshop
          </div>
          <div className="mt-2 text-base font-semibold">
            {customer?.companyName || customer?.name || "Walk-in Customer"}
          </div>
          {customer ? (
            <div className="mt-1 text-xs text-[var(--ink-secondary)]">
              {customer.phone}
              {customer.email ? ` • ${customer.email}` : ""}
            </div>
          ) : (
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              Direct / walk-in studio order
            </div>
          )}
          {customer?.gstin && (
            <div className="mt-1 text-xs font-mono text-[var(--ink-muted)]">
              GSTIN: {customer.gstin}
            </div>
          )}
          <div className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--ink-muted)]">
            Assigned Workshop:{" "}
            <span className="font-medium text-[var(--ink-primary)]">
              {workshop?.name ?? "Unassigned"}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            Production Stage
          </div>
          <div className="mt-2">
            <label htmlFor="order-status" className={LABEL_CLS}>
              Update order workflow status
            </label>
            <select
              id="order-status"
              value={order.status}
              onChange={(e) =>
                updateOrderStatus(order.id, e.target.value as OrderStatus)
              }
              className={INPUT_CLS}
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          {order.notes && (
            <p className="mt-3 text-xs text-[var(--ink-secondary)]">
              Note: {order.notes}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              Financial & GST Summary
            </span>
            <Badge
              variant={
                totals.paymentStatus === "PAID"
                  ? "success"
                  : totals.paymentStatus === "PARTIAL"
                    ? "warning"
                    : "danger"
              }
            >
              {totals.paymentStatus}
            </Badge>
          </div>
          <dl className="mt-3 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Taxable Value</dt>
              <dd className="font-medium">{formatInr(totals.taxableAmount)}</dd>
            </div>
            {order.gstSupplyType === "INTRA_STATE" ? (
              <>
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-muted)]">CGST (9%)</dt>
                  <dd>{formatInr(totals.cgstAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-muted)]">SGST (9%)</dt>
                  <dd>{formatInr(totals.sgstAmount)}</dd>
                </div>
              </>
            ) : order.gstSupplyType === "INTER_STATE" ? (
              <div className="flex justify-between">
                <dt className="text-[var(--ink-muted)]">IGST (18%)</dt>
                <dd>{formatInr(totals.igstAmount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-[var(--border-subtle)] pt-1.5 text-sm font-bold">
              <dt>Grand Total</dt>
              <dd>{formatInr(totals.grandTotal)}</dd>
            </div>
            <div className="flex justify-between text-[var(--success)]">
              <dt>Paid</dt>
              <dd>{formatInr(totals.paidAmount)}</dd>
            </div>
            <div className="flex justify-between font-semibold text-[var(--warning)]">
              <dt>Balance Due</dt>
              <dd>{formatInr(totals.balanceDue)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Line Items */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-semibold">Line Items</h2>
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                <th className="pb-2.5 font-medium">Part / Item</th>
                <th className="pb-2.5 font-medium">Material</th>
                <th className="pb-2.5 font-medium text-right">Qty</th>
                <th className="pb-2.5 font-medium text-right">Weight / Print</th>
                <th className="pb-2.5 font-medium text-right">Unit Price</th>
                <th className="pb-2.5 font-medium text-right">Line Total (Ex-GST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-medium">{item.itemName}</td>
                  <td className="py-3">
                    <Badge>{item.materialType}</Badge>{" "}
                    <span className="text-xs text-[var(--ink-muted)]">
                      {item.color}
                    </span>
                  </td>
                  <td className="py-3 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-3 text-right tabular-nums text-xs text-[var(--ink-muted)]">
                    {item.weightGrams}g • {item.printHours}h
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {formatInr(item.unitPrice)}
                  </td>
                  <td className="py-3 text-right font-semibold tabular-nums">
                    {formatInr(item.quantity * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 md:hidden">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold">{item.itemName}</span>
                <Badge>{item.materialType}</Badge>
              </div>
              <div className="mt-1 text-xs text-[var(--ink-muted)]">
                {item.color} • {item.weightGrams}g • {item.printHours}h
              </div>
              <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                <span>
                  {item.quantity} × {formatInr(item.unitPrice)}
                </span>
                <span className="font-bold">
                  {formatInr(item.quantity * item.unitPrice)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Payments & Attachments */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Payment Ledger</h2>
            {totals.balanceDue > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPayAmount(String(totals.balanceDue));
                  setPayOpen(true);
                }}
                className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
              >
                + Add Payment
              </button>
            )}
          </div>
          {order.payments.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              No payments recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {order.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--ink-primary)]">
                      {p.method.replaceAll("_", " ")} • {p.referenceNo}
                    </div>
                    <div className="text-[var(--ink-muted)]">
                      {p.paymentDate}
                      {p.notes ? ` • ${p.notes}` : ""}
                    </div>
                  </div>
                  <div className="shrink-0 text-sm font-bold tabular-nums text-[var(--success)]">
                    {formatInr(p.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-[var(--accent-text)]" />
              <h2 className="text-sm font-semibold">Part Reference Images</h2>
            </div>
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-panel)] px-3 text-xs font-medium hover:bg-[var(--surface-hover)]">
              <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = "";
                  if (files.length === 0) return;
                  const nextAttachments = [...order.attachments];
                  for (const file of files) {
                    try {
                      const previewUrl = await readAndCompressImage(file);
                      nextAttachments.push({
                        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                        fileName: file.name,
                        previewUrl,
                        caption: "Part reference photo",
                        uploadedAt: new Date().toISOString().slice(0, 10),
                      });
                    } catch {
                      notify(`Could not process ${file.name}`, "info");
                    }
                  }
                  updateOrder(order.id, { attachments: nextAttachments });
                }}
              />
            </label>
          </div>
          {order.attachments.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              No reference photos uploaded for this order.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {order.attachments.map((att) => (
                <div
                  key={att.id}
                  className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={att.previewUrl}
                    alt={att.caption || att.fileName}
                    className="h-32 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium">
                        {att.fileName}
                      </div>
                      <div className="truncate text-[11px] text-[var(--ink-muted)]">
                        {att.caption}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateOrder(order.id, {
                          attachments: order.attachments.filter(
                            (a) => a.id !== att.id
                          ),
                        })
                      }
                      aria-label={`Remove ${att.fileName}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={`Record Payment — ${order.orderNumber}`}
        description={`Remaining balance: ${formatInr(totals.balanceDue)}`}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label htmlFor="pay-amount" className={LABEL_CLS}>
              Amount (INR)
            </label>
            <input
              id="pay-amount"
              type="number"
              step="0.01"
              min="1"
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="pay-method" className={LABEL_CLS}>
              Payment Method
            </label>
            <select
              id="pay-method"
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              className={INPUT_CLS}
            >
              <option value="UPI">UPI</option>
              <option value="BANK_TRANSFER">Bank Transfer (NEFT/IMPS)</option>
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
            </select>
          </div>
          <div>
            <label htmlFor="pay-ref" className={LABEL_CLS}>
              Reference / Transaction ID
            </label>
            <input
              id="pay-ref"
              type="text"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="e.g. UPI-99201412"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="pay-notes" className={LABEL_CLS}>
              Notes
            </label>
            <input
              id="pay-notes"
              type="text"
              value={payNotes}
              onChange={(e) => setPayNotes(e.target.value)}
              placeholder="Optional payment note"
              className={INPUT_CLS}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setPayOpen(false)}
              className={BTN_SECONDARY}
            >
              Cancel
            </button>
            <button type="submit" className={BTN_PRIMARY}>
              Save Payment
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title={`Tax Invoice — ${order.invoiceNumber}`}
        description={`${state.settings.legalName} • GSTIN ${state.settings.gstin}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 sm:grid-cols-2">
            <div>
              <div className="font-semibold text-[var(--ink-primary)]">
                Billed To
              </div>
              <div className="mt-1 font-medium">
                {customer?.companyName || customer?.name || "Walk-in Customer"}
              </div>
              <div className="text-[var(--ink-muted)]">
                {customer?.billingAddress}
              </div>
              {customer?.gstin && (
                <div className="mt-0.5 font-mono text-[var(--ink-secondary)]">
                  GSTIN: {customer.gstin}
                </div>
              )}
            </div>
            <div className="sm:text-right">
              <div className="font-semibold text-[var(--ink-primary)]">
                Invoice Details
              </div>
              <div className="mt-1">Invoice: {order.invoiceNumber}</div>
              <div>Order: {order.orderNumber}</div>
              <div>Date: {order.orderDate}</div>
            </div>
          </div>

          <div className="space-y-1.5 border-b border-[var(--border-subtle)] pb-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 tabular-nums"
              >
                <span className="truncate">
                  {item.itemName} ({item.materialType} × {item.quantity})
                </span>
                <span className="shrink-0 font-medium">
                  {formatInr(item.quantity * item.unitPrice)}
                </span>
              </div>
            ))}
          </div>

          <dl className="space-y-1 tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">Taxable Value</dt>
              <dd>{formatInr(totals.taxableAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--ink-muted)]">GST Total</dt>
              <dd>{formatInr(totals.taxTotal)}</dd>
            </div>
            <div className="flex justify-between text-sm font-bold pt-1">
              <dt>Invoice Grand Total</dt>
              <dd>{formatInr(totals.grandTotal)}</dd>
            </div>
          </dl>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setInvoiceOpen(false)}
              className={BTN_SECONDARY}
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={BTN_PRIMARY}
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
          Loading order details...
        </div>
      }
    >
      <OrderDetailsInner />
    </Suspense>
  );
}
