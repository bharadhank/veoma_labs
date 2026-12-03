"use client";

import React from "react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals } from "@/lib/demo-data";
import { formatInr, roundMoney } from "@/lib/finance";
import { BarComparisonChart, HorizontalBreakdown } from "@/components/charts";
import { EmptyState, PageHeader, StatCard } from "@/components/ui";

export default function ReportsPage() {
  const { state } = useDemoStore();

  const activeOrders = state.orders.filter(
    (o) => o.status !== "CANCELLED" && o.status !== "DRAFT"
  );
  const orderTotals = activeOrders.map((o) => ({
    order: o,
    totals: computeOrderTotals(o),
  }));

  const revenueExGst = roundMoney(
    orderTotals.reduce((acc, r) => acc + r.totals.taxableAmount, 0)
  );
  const prodCost = roundMoney(
    orderTotals.reduce((acc, r) => acc + r.totals.estimatedCost, 0)
  );
  const operatingExpensesExGst = roundMoney(
    state.expenses.reduce((acc, e) => acc + e.amountExGst, 0)
  );
  const payroll = roundMoney(
    state.employees.reduce(
      (acc, e) => acc + e.monthlySalary + e.overtimeBonus - e.deductions,
      0
    )
  );
  const netOperatingProfit = roundMoney(
    revenueExGst - prodCost - operatingExpensesExGst - payroll
  );

  // Expense category breakdown
  const catMap = new Map<string, number>();
  for (const exp of state.expenses) {
    catMap.set(
      exp.category,
      (catMap.get(exp.category) ?? 0) + exp.totalAmount
    );
  }
  const expenseSlices = Array.from(catMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat, val]) => ({
      label: cat.replaceAll("_", " "),
      value: val,
      formattedValue: formatInr(val),
      colorClass: "bg-[var(--warning)]",
    }));

  const pnlBucket = new Map<string, { primary: number; secondary: number }>();
  for (const { order, totals } of orderTotals) {
    const key = order.orderDate.slice(0, 7) || "Current";
    const cur = pnlBucket.get(key) ?? { primary: 0, secondary: 0 };
    cur.primary = roundMoney(cur.primary + totals.taxableAmount);
    pnlBucket.set(key, cur);
  }
  for (const exp of state.expenses) {
    const key = exp.expenseDate.slice(0, 7) || "Current";
    const cur = pnlBucket.get(key) ?? { primary: 0, secondary: 0 };
    cur.secondary = roundMoney(cur.secondary + exp.amountExGst);
    pnlBucket.set(key, cur);
  }
  const pnlTrend = Array.from(pnlBucket.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([label, vals]) => ({ label, ...vals }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Reports"
        subtitle="Reconciled Profit & Loss, operating expenses, payroll, and order gross margins (Ex-GST)."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Recognized Revenue (Ex-GST)"
          value={formatInr(revenueExGst)}
          subtext="Excludes pass-through GST"
        />
        <StatCard
          label="Direct Print Cost"
          value={formatInr(prodCost)}
          subtext="Filament, power & machine hours"
        />
        <StatCard
          label="Overheads + Payroll"
          value={formatInr(roundMoney(operatingExpensesExGst + payroll))}
          subtext={`Expenses ${formatInr(operatingExpensesExGst)} • Payroll ${formatInr(payroll)}`}
          tone="warning"
        />
        <StatCard
          label="Net Operating Margin"
          value={formatInr(netOperatingProfit)}
          subtext="Revenue minus direct cost, overheads & payroll"
          tone={netOperatingProfit >= 0 ? "success" : "danger"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 lg:col-span-2">
          <h2 className="mb-1 text-sm font-semibold">
            Ex-GST Revenue vs Operating Overheads
          </h2>
          <p className="mb-3 text-xs text-[var(--ink-muted)]">
            Monthly comparison
          </p>
          {pnlTrend.length === 0 ? (
            <EmptyState
              title="No P&L trend data yet"
              description="Monthly comparison populates as orders and expenses are recorded."
            />
          ) : (
            <BarComparisonChart
              data={pnlTrend}
              primaryLabel="Revenue (Ex-GST)"
              secondaryLabel="Operating Bills"
              height={220}
            />
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <h2 className="mb-1 text-sm font-semibold">Expense Mix</h2>
          <p className="mb-4 text-xs text-[var(--ink-muted)]">
            By operating category
          </p>
          {expenseSlices.length === 0 ? (
            <EmptyState
              title="No expenses logged"
              description="Expense category breakdown will appear here."
            />
          ) : (
            <HorizontalBreakdown items={expenseSlices} />
          )}
        </div>
      </div>

      {/* Order Margin Breakdown */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-semibold">Order Profitability</h2>
        {orderTotals.length === 0 ? (
          <EmptyState
            title="No orders to analyze"
            description="Order gross margin rows will appear here once orders are created."
          />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                <th className="pb-2.5 font-medium">Order</th>
                <th className="pb-2.5 font-medium text-right">Revenue (Ex-GST)</th>
                <th className="pb-2.5 font-medium text-right">Est. Prod Cost</th>
                <th className="pb-2.5 font-medium text-right">Gross Margin</th>
                <th className="pb-2.5 font-medium text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {orderTotals.map(({ order, totals }) => {
                const pct =
                  totals.taxableAmount > 0
                    ? Math.round((totals.grossMargin / totals.taxableAmount) * 100)
                    : 0;
                return (
                  <tr key={order.id}>
                    <td className="py-3 font-semibold">{order.orderNumber}</td>
                    <td className="py-3 text-right tabular-nums">
                      {formatInr(totals.taxableAmount)}
                    </td>
                    <td className="py-3 text-right tabular-nums text-[var(--ink-muted)]">
                      {formatInr(totals.estimatedCost)}
                    </td>
                    <td className="py-3 text-right font-semibold tabular-nums text-[var(--success)]">
                      {formatInr(totals.grossMargin)}
                    </td>
                    <td className="py-3 text-right tabular-nums">{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="space-y-2.5 md:hidden">
          {orderTotals.map(({ order, totals }) => {
            const pct =
              totals.taxableAmount > 0
                ? Math.round((totals.grossMargin / totals.taxableAmount) * 100)
                : 0;
            return (
              <div
                key={order.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3 text-xs tabular-nums"
              >
                <div className="flex justify-between font-semibold">
                  <span>{order.orderNumber}</span>
                  <span className="text-[var(--success)]">
                    +{formatInr(totals.grossMargin)} ({pct}%)
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-[var(--ink-muted)]">
                  <span>Rev: {formatInr(totals.taxableAmount)}</span>
                  <span>Cost: {formatInr(totals.estimatedCost)}</span>
                </div>
              </div>
            );
          })}
        </div>
          </>
        )}
      </section>
    </div>
  );
}
