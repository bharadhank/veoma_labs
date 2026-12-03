"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Cpu,
  Plus,
  ReceiptIndianRupee,
  Wallet,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals } from "@/lib/demo-data";
import { formatInr, roundMoney } from "@/lib/finance";
import {
  Badge,
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  PageHeader,
  StatCard,
} from "@/components/ui";
import { BarComparisonChart, HorizontalBreakdown } from "@/components/charts";

export default function DashboardPage() {
  const { state } = useDemoStore();

  const activeOrders = state.orders.filter((o) => o.status !== "CANCELLED" && o.status !== "DRAFT");
  const totalsList = activeOrders.map((o) => ({
    order: o,
    totals: computeOrderTotals(o),
  }));

  const totalBilled = roundMoney(
    totalsList.reduce((acc, x) => acc + x.totals.grandTotal, 0)
  );
  const totalCollected = roundMoney(
    totalsList.reduce((acc, x) => acc + x.totals.paidAmount, 0)
  );
  const totalReceivable = roundMoney(totalBilled - totalCollected);
  const totalExpenses = roundMoney(
    state.expenses.reduce((acc, e) => acc + e.totalAmount, 0)
  );
  const printingCount = state.printers.filter((p) => p.status === "PRINTING").length;
  const lowStockCount = state.inventory.filter(
    (i) => i.currentStock <= i.reorderLevel
  ).length;

  const monthBucket = new Map<string, { primary: number; secondary: number }>();
  for (const { order, totals } of totalsList) {
    const key = order.orderDate.slice(0, 7) || "Current";
    const cur = monthBucket.get(key) ?? { primary: 0, secondary: 0 };
    cur.primary = roundMoney(cur.primary + totals.grandTotal);
    monthBucket.set(key, cur);
  }
  for (const exp of state.expenses) {
    const key = exp.expenseDate.slice(0, 7) || "Current";
    const cur = monthBucket.get(key) ?? { primary: 0, secondary: 0 };
    cur.secondary = roundMoney(cur.secondary + exp.totalAmount);
    monthBucket.set(key, cur);
  }
  const monthlySeries = Array.from(monthBucket.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([label, vals]) => ({ label, ...vals }));

  // Material revenue share from active orders
  const materialTotals = new Map<string, number>();
  for (const order of activeOrders) {
    for (const item of order.items) {
      const prev = materialTotals.get(item.materialType) ?? 0;
      materialTotals.set(item.materialType, prev + item.quantity * item.unitPrice);
    }
  }
  const colorPalette: Record<string, string> = {
    PLA: "bg-[var(--accent)]",
    PETG: "bg-teal-600",
    ABS: "bg-[var(--warning)]",
    TPU: "bg-slate-500",
    RESIN: "bg-emerald-800",
  };
  const materialBreakdown = Array.from(materialTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([mat, val]) => ({
      label: mat,
      value: val,
      formattedValue: formatInr(val),
      colorClass: colorPalette[mat] || "bg-[var(--accent)]",
    }));

  const statusTone = (status: string) => {
    if (status === "DELIVERED" || status === "READY") return "success";
    if (status === "IN_PRODUCTION" || status === "POST_PROCESSING") return "info";
    if (status === "CANCELLED") return "danger";
    return "warning";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Overview"
        subtitle="Studio revenue, collections, printer fleet utilization, and inventory alerts."
        actions={
          <>
            <Link href="/calculator" className={BTN_SECONDARY}>
              <Calculator className="h-4 w-4" />
              <span>Cost Calculator</span>
            </Link>
            <Link href="/orders/new" className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>New Order</span>
            </Link>
          </>
        }
      />

      {/* Financial & Ops KPI Grid */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Confirmed Revenue (Inc. GST)"
          value={formatInr(totalBilled)}
          subtext={`${activeOrders.length} active orders`}
        />
        <StatCard
          label="Payments Collected"
          value={formatInr(totalCollected)}
          subtext={`${formatInr(totalReceivable)} pending receivable`}
          tone="success"
        />
        <StatCard
          label="Operating Expenses"
          value={formatInr(totalExpenses)}
          subtext={`${state.expenses.length} recorded bills`}
          tone="warning"
        />
        <StatCard
          label="Printer Fleet Active"
          value={`${printingCount} / ${state.printers.length}`}
          subtext={`${lowStockCount} inventory items at reorder level`}
        />
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 lg:col-span-2">
            <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Revenue vs Operating Expenses
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Monthly studio trend (INR)
              </p>
            </div>
            <Link
              href="/reports"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
            >
              Full reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {monthlySeries.length === 0 ? (
            <EmptyState
              title="No revenue or expense records yet"
              description="Create an order or log an expense to view monthly studio trends."
            />
          ) : (
            <BarComparisonChart data={monthlySeries} height={210} />
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Revenue by Material
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Ex-GST order line totals
            </p>
          </div>
          {materialBreakdown.length === 0 ? (
            <EmptyState
              title="No material data yet"
              description="Material share appears here once orders are created."
            />
          ) : (
            <HorizontalBreakdown items={materialBreakdown} />
          )}
        </div>
      </section>

      {/* Active Printers & Recent Orders */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Live Fleet */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[var(--accent-text)]" />
              <h2 className="text-sm font-semibold">Live Printer Queue</h2>
            </div>
            <Link
              href="/printers"
              className="text-xs font-medium text-[var(--accent-text)] hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="space-y-3">
            {state.printers.length === 0 ? (
              <EmptyState
                title="No printers configured"
                description="Add your 3D printers to monitor print status and utilization."
                action={
                  <Link href="/printers" className={BTN_SECONDARY}>
                    Add Printer
                  </Link>
                }
              />
            ) : (
              state.printers.slice(0, 4).map((printer) => (
              <div
                key={printer.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    {printer.name}
                  </span>
                  <Badge
                    variant={
                      printer.status === "PRINTING"
                        ? "info"
                        : printer.status === "IDLE"
                          ? "success"
                          : "warning"
                    }
                  >
                    {printer.status}
                  </Badge>
                </div>
                {printer.activeJobName ? (
                  <div className="mt-2 space-y-1.5">
                    <div className="truncate text-xs text-[var(--ink-muted)]">
                      {printer.activeJobName}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${printer.activeJobProgress ?? 0}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold tabular-nums text-[var(--ink-secondary)]">
                        {printer.activeJobProgress}%
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-1 text-xs text-[var(--ink-muted)]">
                    {printer.buildVolume} • {printer.nozzleDiameterMm}mm nozzle
                  </div>
                )}
              </div>
            ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent Orders</h2>
            <Link
              href="/orders"
              className="text-xs font-medium text-[var(--accent-text)] hover:underline"
            >
              View all orders
            </Link>
          </div>

          {totalsList.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="Create your first customer order to start tracking production and payments."
              action={
                <Link href="/orders/new" className={BTN_PRIMARY}>
                  <Plus className="h-4 w-4" />
                  <span>Create Order</span>
                </Link>
              }
            />
          ) : (
            <>
              {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                  <th className="pb-2.5 font-medium">Order</th>
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium text-right">Total</th>
                  <th className="pb-2.5 font-medium text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {totalsList.slice(0, 5).map(({ order, totals }) => {
                  const customer = state.customers.find(
                    (c) => c.id === order.customerId
                  );
                  return (
                    <tr key={order.id} className="hover:bg-[var(--surface-panel)]/60">
                      <td className="py-3 font-medium">
                        <Link
                          href={`/orders/view?id=${order.id}`}
                          className="text-[var(--accent-text)] hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 text-[var(--ink-secondary)]">
                        {customer?.companyName || customer?.name || "Walk-in Customer"}
                      </td>
                      <td className="py-3">
                        <Badge variant={statusTone(order.status)}>
                          {order.status.replaceAll("_", " ")}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-semibold tabular-nums">
                        {formatInr(totals.grandTotal)}
                      </td>
                      <td className="py-3 text-right tabular-nums text-[var(--ink-muted)]">
                        {totals.balanceDue > 0 ? (
                          <span className="text-[var(--warning)] font-medium">
                            {formatInr(totals.balanceDue)}
                          </span>
                        ) : (
                          <span className="text-[var(--success)]">Settled</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-2.5 md:hidden">
            {totalsList.slice(0, 5).map(({ order, totals }) => {
              const customer = state.customers.find(
                (c) => c.id === order.customerId
              );
              return (
                <Link
                  key={order.id}
                  href={`/orders/view?id=${order.id}`}
                  className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--accent-text)]">
                      {order.orderNumber}
                    </span>
                    <Badge variant={statusTone(order.status)}>
                      {order.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <div className="mt-1 truncate text-xs text-[var(--ink-secondary)]">
                    {customer?.companyName || customer?.name || "Walk-in Customer"}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {formatInr(totals.grandTotal)}
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      Due: {formatInr(totals.balanceDue)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
            </>
          )}
        </div>
      </section>

      {/* Mobile-friendly quick shortcuts */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/expenses"
          className="flex min-h-[64px] items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 hover:bg-[var(--surface-panel)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--warning-soft)] text-[var(--warning)]">
            <Wallet className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold">Record Daily Expense</div>
            <div className="text-xs text-[var(--ink-muted)]">
              Snap receipt & tag ITC eligibility
            </div>
          </div>
        </Link>
        <Link
          href="/gst"
          className="flex min-h-[64px] items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 hover:bg-[var(--surface-panel)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <ReceiptIndianRupee className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold">GST Output vs ITC</div>
            <div className="text-xs text-[var(--ink-muted)]">
              CGST, SGST & IGST monthly summary
            </div>
          </div>
        </Link>
        <Link
          href="/inventory"
          className="flex min-h-[64px] items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 hover:bg-[var(--surface-panel)] sm:col-span-2 lg:col-span-1"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--danger-soft)] text-[var(--danger)]">
            <Cpu className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold">
              {lowStockCount} Low-Stock Alert{lowStockCount === 1 ? "" : "s"}
            </div>
            <div className="text-xs text-[var(--ink-muted)]">
              Review filament spools & spare parts
            </div>
          </div>
        </Link>
      </section>
    </div>
  );
}
