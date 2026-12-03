"use client";

import React from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals } from "@/lib/demo-data";
import { formatInr, roundMoney } from "@/lib/finance";
import { Badge, BTN_SECONDARY, EmptyState, PageHeader, StatCard } from "@/components/ui";

export default function GstPage() {
  const { state, notify } = useDemoStore();

  const activeOrders = state.orders.filter(
    (o) => o.status !== "CANCELLED" && o.status !== "DRAFT"
  );
  const rows = activeOrders.map((order) => ({
    order,
    customer: state.customers.find((c) => c.id === order.customerId),
    totals: computeOrderTotals(order),
  }));

  const outputCgst = roundMoney(
    rows.reduce((acc, r) => acc + r.totals.cgstAmount, 0)
  );
  const outputSgst = roundMoney(
    rows.reduce((acc, r) => acc + r.totals.sgstAmount, 0)
  );
  const outputIgst = roundMoney(
    rows.reduce((acc, r) => acc + r.totals.igstAmount, 0)
  );
  const totalOutputGst = roundMoney(outputCgst + outputSgst + outputIgst);

  const inputCredit = roundMoney(
    state.expenses
      .filter((e) => e.isItcEligible)
      .reduce((acc, e) => acc + e.gstAmount, 0)
  );
  const netPayable = roundMoney(Math.max(0, totalOutputGst - inputCredit));

  const handleExportCsv = () => {
    const header = [
      "Invoice Number",
      "Order Date",
      "Customer",
      "GSTIN",
      "Supply Type",
      "Taxable Value",
      "CGST",
      "SGST",
      "IGST",
      "Total GST",
      "Grand Total",
    ];
    const csvRows = rows.map(({ order, customer, totals }) => [
      order.invoiceNumber,
      order.orderDate,
      customer?.companyName || customer?.name || "Walk-in Customer",
      customer?.gstin || "B2C",
      order.gstSupplyType,
      totals.taxableAmount.toFixed(2),
      totals.cgstAmount.toFixed(2),
      totals.sgstAmount.toFixed(2),
      totals.igstAmount.toFixed(2),
      totals.taxTotal.toFixed(2),
      totals.grandTotal.toFixed(2),
    ]);
    const csv = [header, ...csvRows]
      .map((r) =>
        r.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `veoma-gstr-summary-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Downloaded GSTR summary CSV");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="GST Management"
        subtitle={`${
          state.settings.gstin
            ? `GSTIN ${state.settings.gstin}`
            : "Configure GSTIN in Settings"
        } • Output tax liability vs Input Tax Credit (ITC)`}
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className={BTN_SECONDARY}
          >
            <Download className="h-4 w-4" />
            <span>Export GSTR CSV</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Output GST"
          value={formatInr(totalOutputGst)}
          subtext={`CGST ${formatInr(outputCgst)} • SGST ${formatInr(outputSgst)}`}
        />
        <StatCard
          label="Output IGST"
          value={formatInr(outputIgst)}
          subtext="Inter-state supplies"
        />
        <StatCard
          label="Eligible Input Credit (ITC)"
          value={formatInr(inputCredit)}
          subtext="From GST vendor invoices"
          tone="success"
        />
        <StatCard
          label="Net GST Payable"
          value={formatInr(netPayable)}
          subtext="Output GST minus ITC"
          tone="warning"
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No GST invoices yet"
          description="Taxable value, CGST/SGST, and IGST breakdowns populate automatically as orders are created."
        />
      ) : (
        <>
          {/* Desktop Table */}
      <div className="hidden lg:block overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] text-xs text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Invoice #</th>
                <th className="px-4 py-3 font-semibold">Customer & GSTIN</th>
                <th className="px-4 py-3 font-semibold">Supply</th>
                <th className="px-4 py-3 font-semibold text-right">Taxable</th>
                <th className="px-4 py-3 font-semibold text-right">CGST</th>
                <th className="px-4 py-3 font-semibold text-right">SGST</th>
                <th className="px-4 py-3 font-semibold text-right">IGST</th>
                <th className="px-4 py-3 font-semibold text-right">Total Tax</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map(({ order, customer, totals }) => (
                <tr key={order.id} className="hover:bg-[var(--surface-panel)]/60">
                  <td className="px-4 py-3.5 font-semibold">
                    <Link
                      href={`/orders/view?id=${order.id}`}
                      className="text-[var(--accent-text)] hover:underline"
                    >
                      {order.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium">
                      {customer?.companyName || customer?.name || "Walk-in Customer"}
                    </div>
                    <div className="font-mono text-xs text-[var(--ink-muted)]">
                      {customer?.gstin || "B2C Unregistered"}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={customer?.gstin ? "info" : "neutral"}>
                      {order.gstSupplyType.replaceAll("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatInr(totals.taxableAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatInr(totals.cgstAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatInr(totals.sgstAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatInr(totals.igstAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                    {formatInr(totals.taxTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {rows.map(({ order, customer, totals }) => (
          <div
            key={order.id}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link
                  href={`/orders/view?id=${order.id}`}
                  className="text-sm font-bold text-[var(--accent-text)]"
                >
                  {order.invoiceNumber}
                </Link>
                <div className="text-xs text-[var(--ink-muted)]">
                  {customer?.companyName || customer?.name || "Walk-in Customer"}
                </div>
              </div>
              <Badge variant={customer?.gstin ? "info" : "neutral"}>
                {order.gstSupplyType === "INTRA_STATE" ? "CGST+SGST" : "IGST"}
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs tabular-nums">
              <span>Taxable: {formatInr(totals.taxableAmount)}</span>
              <span className="font-bold">GST: {formatInr(totals.taxTotal)}</span>
            </div>
          </div>
        ))}
      </div>
        </>
      )}
    </div>
  );
}
