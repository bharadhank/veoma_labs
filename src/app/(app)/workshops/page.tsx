"use client";

import React, { useState } from "react";
import { Building2, Pencil, Plus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { computeOrderTotals, Workshop } from "@/lib/demo-data";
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

export default function WorkshopsPage() {
  const { state, addWorkshop, updateWorkshop } = useDemoStore();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("Chennai");
  const [address, setAddress] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("20000");
  const [electricityRate, setElectricityRate] = useState("8.5");

  const openCreateModal = () => {
    setEditingId(null);
    setCode("");
    setName("");
    setCity("Chennai");
    setAddress("");
    setMonthlyRent("20000");
    setElectricityRate("8.5");
    setOpen(true);
  };

  const openEditModal = (ws: Workshop) => {
    setEditingId(ws.id);
    setCode(ws.code);
    setName(ws.name);
    setCity(ws.city);
    setAddress(ws.address);
    setMonthlyRent(String(ws.monthlyRent));
    setElectricityRate(String(ws.electricityRatePerKwh));
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      city: city.trim(),
      state: "Tamil Nadu",
      address: address.trim() || city.trim(),
      monthlyRent: Number(monthlyRent) || 0,
      electricityRatePerKwh: Number(electricityRate) || 8.5,
      isActive: true,
    };
    if (editingId) {
      updateWorkshop(editingId, payload);
    } else {
      addWorkshop(payload);
    }
    setEditingId(null);
    setCode("");
    setName("");
    setAddress("");
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Workshops"
        subtitle="Production locations, electricity tariffs, printer allocation, and revenue contribution."
        actions={
          <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add Workshop</span>
          </button>
        }
      />

      {state.workshops.length === 0 ? (
        <EmptyState
          title="No workshops configured"
          description="Create your first print studio or workshop location to assign printers, staff, and electricity tariffs."
          action={
            <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Add Workshop</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.workshops.map((ws) => {
          const printers = state.printers.filter((p) => p.workshopId === ws.id);
          const staff = state.employees.filter((e) => e.workshopId === ws.id);
          const orders = state.orders.filter((o) => o.workshopId === ws.id);
          const wsRevenue = orders.reduce(
            (acc, o) => acc + computeOrderTotals(o).grandTotal,
            0
          );

          return (
            <div
              key={ws.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold">{ws.name}</h2>
                      <Badge variant="info">{ws.code}</Badge>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {ws.address}, {ws.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant={ws.isActive ? "success" : "neutral"}>
                    {ws.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => openEditModal(ws)}
                    aria-label={`Edit ${ws.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-4">
                <div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Printers</div>
                  <div className="mt-0.5 text-sm font-bold tabular-nums">
                    {printers.length}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Staff</div>
                  <div className="mt-0.5 text-sm font-bold tabular-nums">
                    {staff.length}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Power Tariff</div>
                  <div className="mt-0.5 text-sm font-bold tabular-nums">
                    ₹{ws.electricityRatePerKwh}/kWh
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Monthly Rent</div>
                  <div className="mt-0.5 text-sm font-bold tabular-nums">
                    {formatInr(ws.monthlyRent)}
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-lg bg-[var(--surface-panel)] px-3 py-2 text-xs flex items-center justify-between">
                <span className="text-[var(--ink-muted)]">
                  Assigned Order Volume ({orders.length} orders)
                </span>
                <span className="font-semibold tabular-nums">
                  {formatInr(wsRevenue)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      )}

      <Modal
        open={open}
        onClose={() => {
          setEditingId(null);
          setOpen(false);
        }}
        title={editingId ? "Edit Workshop" : "Add Workshop"}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Workshop Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="WS-03"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Workshop Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ambattur Farm Annex"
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
              <label className={LABEL_CLS}>Electricity Tariff (₹/kWh)</label>
              <input
                type="number"
                step="0.1"
                value={electricityRate}
                onChange={(e) => setElectricityRate(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Monthly Rent (₹)</label>
            <input
              type="number"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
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
              Save Workshop
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
