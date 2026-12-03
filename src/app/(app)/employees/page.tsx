"use client";

import React, { useState } from "react";
import { CheckCircle2, Pencil, Plus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { Employee } from "@/lib/demo-data";
import { formatInr, roundMoney } from "@/lib/finance";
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

export default function EmployeesPage() {
  const { state, toggleSalaryPaid, addEmployee, updateEmployee } =
    useDemoStore();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [workshopId, setWorkshopId] = useState(state.workshops[0]?.id ?? "");
  const [monthlySalary, setMonthlySalary] = useState("24000");
  const [overtimeBonus, setOvertimeBonus] = useState("0");
  const [deductions, setDeductions] = useState("0");
  const [upiId, setUpiId] = useState("");

  const openCreateModal = () => {
    setEditingId(null);
    setName("");
    setPhone("");
    setDesignation("");
    setWorkshopId(state.workshops[0]?.id ?? "");
    setMonthlySalary("24000");
    setOvertimeBonus("0");
    setDeductions("0");
    setUpiId("");
    setOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingId(emp.id);
    setName(emp.name);
    setPhone(emp.phone);
    setDesignation(emp.designation);
    setWorkshopId(emp.workshopId);
    setMonthlySalary(String(emp.monthlySalary));
    setOvertimeBonus(String(emp.overtimeBonus));
    setDeductions(String(emp.deductions));
    setUpiId(emp.upiId);
    setOpen(true);
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const basePayload = {
      name: name.trim(),
      phone: phone.trim(),
      designation: designation.trim() || "Print Technician",
      workshopId,
      monthlySalary: Number(monthlySalary) || 20000,
      overtimeBonus: Number(overtimeBonus) || 0,
      deductions: Number(deductions) || 0,
      upiId: upiId.trim() || "staff@upi",
    };
    if (editingId) {
      updateEmployee(editingId, basePayload);
    } else {
      addEmployee({
        ...basePayload,
        salaryPaidForMonth: false,
        joinDate: new Date().toISOString().slice(0, 10),
      });
    }
    setEditingId(null);
    setName("");
    setPhone("");
    setDesignation("");
    setOvertimeBonus("0");
    setDeductions("0");
    setUpiId("");
    setOpen(false);
  };

  const totalPayroll = roundMoney(
    state.employees.reduce(
      (acc, e) => acc + e.monthlySalary + e.overtimeBonus - e.deductions,
      0
    )
  );
  const paidPayroll = roundMoney(
    state.employees
      .filter((e) => e.salaryPaidForMonth)
      .reduce(
        (acc, e) => acc + e.monthlySalary + e.overtimeBonus - e.deductions,
        0
      )
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Employees & Salaries"
        subtitle="Studio staff roster, workshop assignments, and monthly payroll payout status."
        actions={
          <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add Employee</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Active Employees"
          value={String(state.employees.length)}
          subtext="Across all workshops"
        />
        <StatCard
          label="Monthly Net Payroll"
          value={formatInr(totalPayroll)}
          subtext="Base + overtime - deductions"
        />
        <StatCard
          label="Disbursed This Month"
          value={formatInr(paidPayroll)}
          subtext={`${formatInr(roundMoney(totalPayroll - paidPayroll))} pending`}
          tone="success"
        />
      </div>

      {state.employees.length === 0 ? (
        <EmptyState
          title="No employees added yet"
          description="Add studio staff to manage workshop assignments and monthly salary payouts."
          action={
            <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Add Employee</span>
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
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Workshop</th>
                <th className="px-4 py-3 font-semibold text-right">Base</th>
                <th className="px-4 py-3 font-semibold text-right">Overtime</th>
                <th className="px-4 py-3 font-semibold text-right">Deductions</th>
                <th className="px-4 py-3 font-semibold text-right">Net Pay</th>
                <th className="px-4 py-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {state.employees.map((emp) => {
                const ws = state.workshops.find((w) => w.id === emp.workshopId);
                const net = emp.monthlySalary + emp.overtimeBonus - emp.deductions;
                return (
                  <tr key={emp.id} className="hover:bg-[var(--surface-panel)]/60">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold">{emp.name}</div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {emp.employeeCode} • {emp.designation}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--ink-secondary)]">
                      {ws?.name ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      {formatInr(emp.monthlySalary)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[var(--success)]">
                      +{formatInr(emp.overtimeBonus)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[var(--danger)]">
                      -{formatInr(emp.deductions)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums">
                      {formatInr(net)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          aria-label={`Edit ${emp.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSalaryPaid(emp.id)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium hover:bg-[var(--surface-hover)]"
                        >
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              emp.salaryPaidForMonth
                                ? "text-[var(--success)]"
                                : "text-[var(--ink-muted)]"
                            }`}
                          />
                          <span>{emp.salaryPaidForMonth ? "Paid" : "Mark Paid"}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {state.employees.map((emp) => {
          const net = emp.monthlySalary + emp.overtimeBonus - emp.deductions;
          return (
            <div
              key={emp.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold">{emp.name}</div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {emp.designation} • {emp.upiId}
                  </div>
                </div>
                <Badge variant={emp.salaryPaidForMonth ? "success" : "warning"}>
                  {emp.salaryPaidForMonth ? "Paid" : "Pending"}
                </Badge>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs tabular-nums">
                <span>
                  Net Pay: <strong className="text-sm">{formatInr(net)}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(emp)}
                    aria-label={`Edit ${emp.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSalaryPaid(emp.id)}
                    className="min-h-9 rounded-lg border border-[var(--border-strong)] px-3 font-medium"
                  >
                    {emp.salaryPaidForMonth ? "Set Pending" : "Mark Paid"}
                  </button>
                </div>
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
        title={editingId ? "Edit Employee" : "Add Employee"}
      >
        <form onSubmit={handleAddEmployee} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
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
              <label className={LABEL_CLS}>Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Print Operator"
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
              <label className={LABEL_CLS}>Monthly Salary (₹)</label>
              <input
                type="number"
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Overtime Bonus (₹)</label>
              <input
                type="number"
                min={0}
                value={overtimeBonus}
                onChange={(e) => setOvertimeBonus(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Deductions (₹)</label>
              <input
                type="number"
                min={0}
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@oksbi"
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
              Save Employee
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
