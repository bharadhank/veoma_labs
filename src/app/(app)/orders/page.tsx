"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Plus, Search } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals, OrderStatus } from "@/lib/demo-data";
import { formatInr } from "@/lib/finance";
import {
  Badge,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLS,
  PageHeader,
} from "@/components/ui";

const STATUS_FILTERS: Array<"ALL" | OrderStatus> = [
  "ALL",
  "CONFIRMED",
  "IN_PRODUCTION",
  "POST_PROCESSING",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersPage() {
  const { state } = useDemoStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
      if (!q) return true;
      const customer = state.customers.find((c) => c.id === order.customerId);
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.invoiceNumber.toLowerCase().includes(q) ||
        (customer?.name.toLowerCase().includes(q) ?? false) ||
        (customer?.companyName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [state.orders, state.customers, query, statusFilter]);

  const statusTone = (status: OrderStatus) => {
    if (status === "DELIVERED" || status === "READY") return "success";
    if (status === "IN_PRODUCTION" || status === "POST_PROCESSING") return "info";
    if (status === "CANCELLED") return "danger";
    return "warning";
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orders"
        subtitle="Track customer print jobs, GST invoices, and payment balances."
        actions={
          <Link href="/orders/new" className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Create Order</span>
          </Link>
        }
      />

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order #, invoice #, or customer..."
            className={`${INPUT_CLS} pl-9`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                {status === "ALL" ? "All Orders" : status.replaceAll("_", " ")}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching orders"
          description="Try clearing your search filter or create a new customer order."
          action={
            <Link href="/orders/new" className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Create Order</span>
            </Link>
          }
        />
      ) : (
        <>
          {/* Wide Desktop Table */}
          <div className="hidden lg:block overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] text-xs text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order #</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold text-right">Grand Total</th>
                    <th className="px-4 py-3 font-semibold text-right">Balance</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filtered.map((order) => {
                    const customer = state.customers.find(
                      (c) => c.id === order.customerId
                    );
                    const totals = computeOrderTotals(order);
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-[var(--surface-panel)]/60"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-[var(--ink-primary)]">
                            {order.orderNumber}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            {order.items.length} item
                            {order.items.length === 1 ? "" : "s"}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-[var(--ink-primary)]">
                            {customer?.companyName ||
                              customer?.name ||
                              "Walk-in Customer"}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            {customer
                              ? `${customer.city}, ${customer.stateName}`
                              : "Direct order"}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-[var(--ink-secondary)]">
                          {order.dueDate}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={statusTone(order.status)}>
                            {order.status.replaceAll("_", " ")}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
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
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                          {formatInr(totals.grandTotal)}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums">
                          {formatInr(totals.balanceDue)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Link
                            href={`/orders/view?id=${order.id}`}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Card List */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {filtered.map((order) => {
              const customer = state.customers.find(
                (c) => c.id === order.customerId
              );
              const totals = computeOrderTotals(order);
              return (
                <Link
                  key={order.id}
                  href={`/orders/view?id=${order.id}`}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 transition-colors hover:border-[var(--accent)]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[var(--accent-text)]">
                          {order.orderNumber}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          Due {order.dueDate}
                        </div>
                      </div>
                      <Badge variant={statusTone(order.status)}>
                        {order.status.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    <div className="mt-2.5 text-sm font-medium text-[var(--ink-primary)]">
                      {customer?.companyName ||
                        customer?.name ||
                        "Walk-in Customer"}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {order.items.length} line item
                      {order.items.length === 1 ? "" : "s"} •{" "}
                      {order.gstSupplyType.replaceAll("_", " ")}
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs tabular-nums">
                    <div>
                      <span className="text-[var(--ink-muted)]">Total </span>
                      <span className="font-bold text-[var(--ink-primary)]">
                        {formatInr(totals.grandTotal)}
                      </span>
                    </div>
                    <Badge
                      variant={
                        totals.paymentStatus === "PAID"
                          ? "success"
                          : totals.paymentStatus === "PARTIAL"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {totals.balanceDue > 0
                        ? `Due ${formatInr(totals.balanceDue)}`
                        : "Paid"}
                    </Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
