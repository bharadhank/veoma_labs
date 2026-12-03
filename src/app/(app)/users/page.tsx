"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { AppModule, ROLE_LABELS, ROLE_PERMISSIONS, UserRole } from "@/lib/rbac";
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

const ROLES: UserRole[] = ["ADMIN", "MANAGER", "OPERATOR", "ACCOUNTANT", "VIEWER"];

export default function UsersPage() {
  const { state, addUser, toggleUserActive } = useDemoStore();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("OPERATOR");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role,
      isActive: true,
    });
    setName("");
    setEmail("");
    setPhone("");
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Management"
        subtitle="Manage team accounts, RBAC role assignments, and active workspace access."
        actions={
          <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </button>
        }
      />

      {state.users.length === 0 ? (
        <EmptyState
          title="No team users added yet"
          description="Add team members and assign role-based permissions using the matrix below."
          action={
            <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
              <Plus className="h-4 w-4" />
              <span>Add User</span>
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
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Last Sign-In</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {state.users.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--surface-panel)]/60">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {u.email} • {u.phone}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant="info">{ROLE_LABELS[u.role]}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs tabular-nums text-[var(--ink-muted)]">
                    {u.lastLoginAt}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={u.isActive ? "success" : "danger"}>
                      {u.isActive ? "Active" : "Disabled"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u.id)}
                      className="min-h-9 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-medium hover:bg-[var(--surface-hover)]"
                    >
                      {u.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {state.users.map((u) => (
          <div
            key={u.id}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold">{u.name}</div>
                <div className="truncate text-xs text-[var(--ink-muted)]">
                  {u.email}
                </div>
              </div>
              <Badge variant="info">{ROLE_LABELS[u.role]}</Badge>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs">
              <Badge variant={u.isActive ? "success" : "danger"}>
                {u.isActive ? "Active" : "Disabled"}
              </Badge>
              <button
                type="button"
                onClick={() => toggleUserActive(u.id)}
                className="min-h-9 rounded-lg border border-[var(--border-strong)] px-3 font-medium"
              >
                {u.isActive ? "Deactivate" : "Reactivate"}
              </button>
            </div>
          </div>
        ))}
      </div>
        </>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Team User">
        <form onSubmit={handleSubmit} className="space-y-3.5">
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
            <label className={LABEL_CLS}>Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>RBAC Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className={INPUT_CLS}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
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
              Create User
            </button>
          </div>
        </form>
      </Modal>

      {/* Role Permissions Matrix */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
        <h2 className="mb-1 text-sm font-semibold">RBAC Permissions Matrix</h2>
        <p className="mb-4 text-xs text-[var(--ink-muted)]">
          Module-level visibility and actions enforced across navigation and routes.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                <th className="pb-2.5 pr-4 font-semibold">Module</th>
                {ROLES.map((r) => (
                  <th key={r} className="pb-2.5 px-2 font-semibold">
                    {ROLE_LABELS[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {(Object.keys(ROLE_PERMISSIONS.ADMIN) as AppModule[]).map((mod) => (
                <tr key={mod}>
                  <td className="py-2.5 pr-4 font-medium capitalize text-[var(--ink-primary)]">
                    {mod}
                  </td>
                  {ROLES.map((r) => {
                    const actions = ROLE_PERMISSIONS[r][mod];
                    return (
                      <td key={r} className="py-2.5 px-2 text-[var(--ink-muted)]">
                        {actions.length === 0 ? "—" : actions.join(", ")}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
