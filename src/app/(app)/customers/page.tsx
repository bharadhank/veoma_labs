"use client";

import React, { useMemo, useState } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals, Customer } from "@/lib/demo-data";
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
} from "@/components/ui";

export default function CustomersPage() {
  const { state, addCustomer, updateCustomer } = useDemoStore();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gstin, setGstin] = useState("");
  const [city, setCity] = useState("Chennai");
  const [stateName, setStateName] = useState("Tamil Nadu");
  const [stateCode, setStateCode] = useState("33");
  const [billingAddress, setBillingAddress] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.customers;
    return state.customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.companyName?.toLowerCase().includes(q) ?? false) ||
        c.phone.includes(q) ||
        (c.gstin?.toLowerCase().includes(q) ?? false)
    );
  }, [state.customers, query]);

  const getCustomerStats = (customerId: string) => {
    const orders = state.orders.filter((o) => o.customerId === customerId);
    const totalBilled = orders.reduce(
      (acc, o) => acc + computeOrderTotals(o).grandTotal,
      0
    );
    const balanceDue = orders.reduce(
      (acc, o) => acc + computeOrderTotals(o).balanceDue,
      0
    );
    return { count: orders.length, totalBilled, balanceDue };
  };

  const openCreateModal = () => {
    setEditingId(null);
    setName("");
    setCompanyName("");
    setPhone("");
    setEmail("");
    setGstin("");
    setCity("Chennai");
    setStateName("Tamil Nadu");
    setStateCode("33");
    setBillingAddress("");
    setOpen(true);
  };

  const openEditModal = (cust: Customer) => {
    setEditingId(cust.id);
    setName(cust.name);
    setCompanyName(cust.companyName ?? "");
    setPhone(cust.phone);
    setEmail(cust.email);
    setGstin(cust.gstin ?? "");
    setCity(cust.city);
    setStateName(cust.stateName);
    setStateCode(cust.stateCode);
    setBillingAddress(cust.billingAddress);
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const payload = {
      name: name.trim(),
      companyName: companyName.trim() || undefined,
      phone: phone.trim(),
      email: email.trim(),
      gstin: gstin.trim().toUpperCase() || undefined,
      city: city.trim(),
      stateName: stateName.trim(),
      stateCode: stateCode.trim(),
      billingAddress: billingAddress.trim() || city.trim(),
    };
    if (editingId) {
      updateCustomer(editingId, payload);
    } else {
      addCustomer(payload);
    }
    setEditingId(null);
    setName("");
    setCompanyName("");
    setPhone("");
    setEmail("");
    setGstin("");
    setBillingAddress("");
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        subtitle="B2B and B2C client profiles, GSTIN state codes, and receivables."
        actions={
          <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        }
      />

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by customer, company, phone, or GSTIN..."
            className={`${INPUT_CLS} pl-9`}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No customers yet"
          description="Add your first B2B or B2C customer to track orders, GSTINs, and balances."
          action={
            <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Add Customer</span>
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
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Location / GSTIN</th>
                <th className="px-4 py-3 font-semibold text-right">Orders</th>
                <th className="px-4 py-3 font-semibold text-right">Total Billed</th>
                <th className="px-4 py-3 font-semibold text-right">Balance Due</th>
                <th className="px-4 py-3 font-semibold text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((cust) => {
                const stats = getCustomerStats(cust.id);
                return (
                  <tr key={cust.id} className="hover:bg-[var(--surface-panel)]/60">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[var(--ink-primary)]">
                        {cust.companyName || cust.name}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {cust.companyName ? cust.name : cust.code}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div>{cust.phone}</div>
                      <div className="text-[var(--ink-muted)]">{cust.email}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div>
                        {cust.city}, {cust.stateName} ({cust.stateCode})
                      </div>
                      {cust.gstin ? (
                        <div className="font-mono text-[var(--ink-muted)]">
                          {cust.gstin}
                        </div>
                      ) : (
                        <Badge>B2C</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      {stats.count}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                      {formatInr(stats.totalBilled)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      {stats.balanceDue > 0 ? (
                        <span className="font-semibold text-[var(--warning)]">
                          {formatInr(stats.balanceDue)}
                        </span>
                      ) : (
                        <span className="text-[var(--success)]">₹0.00</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(cust)}
                        aria-label={`Edit ${cust.name}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs font-medium hover:bg-[var(--surface-hover)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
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
        {filtered.map((cust) => {
          const stats = getCustomerStats(cust.id);
          return (
            <div
              key={cust.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">
                    {cust.companyName || cust.name}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {cust.companyName ? cust.name : cust.code}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant={cust.gstin ? "info" : "neutral"}>
                    {cust.gstin ? "B2B" : "B2C"}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => openEditModal(cust)}
                    aria-label={`Edit ${cust.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="mt-2 space-y-0.5 text-xs text-[var(--ink-secondary)]">
                <div>{cust.phone}</div>
                <div>
                  {cust.city}, {cust.stateName}
                </div>
                {cust.gstin && (
                  <div className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {cust.gstin}
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs tabular-nums">
                <span>
                  {stats.count} order{stats.count === 1 ? "" : "s"} •{" "}
                  <strong>{formatInr(stats.totalBilled)}</strong>
                </span>
                <span
                  className={
                    stats.balanceDue > 0
                      ? "font-semibold text-[var(--warning)]"
                      : "text-[var(--success)]"
                  }
                >
                  Due {formatInr(stats.balanceDue)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}

      <Modal
        open={open}
        onClose={() => {
          setEditingId(null);
          setOpen(false);
        }}
        title={editingId ? "Edit Customer" : "Add Customer"}
        description="Store GSTIN and state code for automatic CGST+SGST / IGST detection."
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Contact Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Phone *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>GSTIN (Optional)</label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="33AABCV..."
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>State Name</label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>State Code</label>
              <input
                type="text"
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Billing Address</label>
            <input
              type="text"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              className={INPUT_CLS}
            />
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
              Save Customer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
