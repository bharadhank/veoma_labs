"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { PrinterStatus } from "@/lib/demo-data";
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
  StatCard,
} from "@/components/ui";

const STATUSES: PrinterStatus[] = ["IDLE", "PRINTING", "MAINTENANCE", "OFFLINE"];

export default function PrintersPage() {
  const { state, updatePrinterStatus, addPrinter } = useDemoStore();
  const [filter, setFilter] = useState<"ALL" | PrinterStatus>("ALL");
  const [open, setOpen] = useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [model, setModel] = useState("");
  const [workshopId, setWorkshopId] = useState(state.workshops[0]?.id ?? "");
  const [nozzle, setNozzle] = useState("0.4");
  const [buildVolume, setBuildVolume] = useState("256×256×256 mm");
  const [watts, setWatts] = useState("350");
  const [depRate, setDepRate] = useState("40");

  const handleAddPrinter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    addPrinter({
      workshopId,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      model: model.trim() || name.trim(),
      status: "IDLE",
      nozzleDiameterMm: Number(nozzle) || 0.4,
      buildVolume: buildVolume.trim() || "256×256×256 mm",
      powerRatingWatts: Number(watts) || 300,
      depreciationPerHour: Number(depRate) || 35,
      totalPrintHours: 0,
      lastMaintenanceAt: new Date().toISOString().slice(0, 10),
    });
    setCode("");
    setName("");
    setModel("");
    setOpen(false);
  };

  const filtered = state.printers.filter(
    (p) => filter === "ALL" || p.status === filter
  );
  const printingCount = state.printers.filter((p) => p.status === "PRINTING").length;
  const totalHours = state.printers.reduce((acc, p) => acc + p.totalPrintHours, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Printers"
        subtitle="3D printer fleet utilization, active print progress, power specs, and status control."
        actions={
          <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add Printer</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Total Fleet"
          value={String(state.printers.length)}
          subtext={`${printingCount} actively printing`}
        />
        <StatCard
          label="Cumulative Fleet Hours"
          value={`${totalHours.toLocaleString("en-IN")} hrs`}
          subtext="Tracked across all workshops"
        />
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <label htmlFor="printer-filter" className={LABEL_CLS}>
            Filter Fleet Status
          </label>
          <select
            id="printer-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as "ALL" | PrinterStatus)}
            className={INPUT_CLS}
          >
            <option value="ALL">All Printers</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No printers registered"
          description="Add your 3D printers to monitor fleet status, nozzle size, wattage, and depreciation rates."
          action={
            <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Add Printer</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((printer) => {
          const workshop = state.workshops.find(
            (w) => w.id === printer.workshopId
          );
          return (
            <div
              key={printer.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold">{printer.name}</h2>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {printer.code} • {workshop?.name ?? "Unassigned"}
                    </div>
                  </div>
                  <Badge
                    variant={
                      printer.status === "PRINTING"
                        ? "info"
                        : printer.status === "IDLE"
                          ? "success"
                          : printer.status === "MAINTENANCE"
                            ? "warning"
                            : "danger"
                    }
                  >
                    {printer.status}
                  </Badge>
                </div>

                {printer.activeJobName && printer.status === "PRINTING" && (
                  <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3">
                    <div className="truncate text-xs font-medium">
                      {printer.activeJobName}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${printer.activeJobProgress ?? 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold tabular-nums">
                        {printer.activeJobProgress}%
                      </span>
                    </div>
                  </div>
                )}

                <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <dt className="text-[var(--ink-muted)]">Build Volume</dt>
                    <dd className="font-medium">{printer.buildVolume}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Nozzle / Power</dt>
                    <dd className="font-medium">
                      {printer.nozzleDiameterMm}mm • {printer.powerRatingWatts}W
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Depreciation</dt>
                    <dd className="font-medium tabular-nums">
                      {formatInr(printer.depreciationPerHour)}/hr
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Total Runtime</dt>
                    <dd className="font-medium tabular-nums">
                      {printer.totalPrintHours} hrs
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                <label className={LABEL_CLS}>Machine Status</label>
                <select
                  value={printer.status}
                  onChange={(e) =>
                    updatePrinterStatus(
                      printer.id,
                      e.target.value as PrinterStatus
                    )
                  }
                  className={INPUT_CLS}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add 3D Printer">
        <form onSubmit={handleAddPrinter} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Printer Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="PRT-P1S-03"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Printer Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bambu P1S #3"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Bambu Lab P1S"
                className={INPUT_CLS}
              />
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
              <label className={LABEL_CLS}>Nozzle (mm)</label>
              <input
                type="number"
                step="0.05"
                value={nozzle}
                onChange={(e) => setNozzle(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Power Rating (W)</label>
              <input
                type="number"
                value={watts}
                onChange={(e) => setWatts(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Depreciation (₹/hr)</label>
              <input
                type="number"
                value={depRate}
                onChange={(e) => setDepRate(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Build Volume</label>
              <input
                type="text"
                value={buildVolume}
                onChange={(e) => setBuildVolume(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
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
              Save Printer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
