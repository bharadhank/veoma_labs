"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  ReceiptIndianRupee,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { ROLE_LABELS, UserRole } from "@/lib/rbac";

const ROLES: Array<{ role: UserRole; shortLabel: string }> = [
  { role: "ADMIN", shortLabel: "Admin" },
  { role: "MANAGER", shortLabel: "Manager" },
  { role: "OPERATOR", shortLabel: "Operator" },
  { role: "ACCOUNTANT", shortLabel: "Accountant" },
];

const CAPABILITIES = [
  {
    icon: ReceiptIndianRupee,
    title: "Orders & GST Invoicing",
    desc: "CGST, SGST, and IGST splits reconciled with payment ledgers.",
  },
  {
    icon: Calculator,
    title: "Production Costing",
    desc: "PLA, ABS, PETG, TPU, and resin batch quotes with power & depreciation.",
  },
  {
    icon: Cpu,
    title: "Fleet, Inventory & Payroll",
    desc: "Workshop printers, immutable spool ledgers, and monthly staff payouts.",
  },
];

const STORAGE_KEY = "veoma-labs-ui-v2";

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("ADMIN");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const persistRoleAndEnter = (targetEmail?: string) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      const displayName = targetEmail
        ? targetEmail.split("@")[0].replace(/[._-]+/g, " ")
        : ROLE_LABELS[selectedRole];
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...parsed,
          activeRole: selectedRole,
          activeUserName: displayName || ROLE_LABELS[selectedRole],
        })
      );
    } catch {
      // Ignore storage errors
    }
    router.push("/");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || password.length < 4) {
      setError("Enter a valid email address and password (min 4 characters).");
      return;
    }
    setError(null);
    persistRoleAndEnter(cleanEmail);
  };

  return (
    <div className="min-h-screen w-full bg-[var(--surface-canvas)] text-[var(--ink-primary)] lg:grid lg:grid-cols-12">
      {/* Left Precision Studio Panel (Desktop 1024px+) */}
      <aside className="relative hidden overflow-hidden bg-[#0b1324] text-slate-100 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10 xl:col-span-6 xl:p-14">
        {/* Subtle technical blueprint grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Top Brand Mark */}
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2563eb] text-sm font-bold tracking-tight text-white">
            VL
          </span>
          <div>
            <div className="text-sm font-bold tracking-wide text-white">
              VEOMA LABS
            </div>
            <div className="text-xs text-slate-400">
              3D Printing Operations & Financial ERP
            </div>
          </div>
        </div>

        {/* Center Editorial Statement + Isometric Print-Bed Blueprint */}
        <div className="relative z-10 my-auto space-y-8 py-8">
          <div className="max-w-lg space-y-3">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
              Precision control for additive manufacturing.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 xl:text-base">
              Manage customer print orders, production costing, GST compliance,
              inventory ledgers, and multi-workshop fleets from one workspace.
            </p>
          </div>

          {/* Authored Vector Isometric Print-Bed Schematic */}
          <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-mono text-[11px] tracking-wider text-slate-400 uppercase">
                Studio Architecture
              </span>
              <span className="font-mono text-[11px] text-sky-400">
                17 Modules Ready
              </span>
            </div>
            <div className="mt-4 space-y-3.5">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-sky-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-100">
                        {cap.title}
                      </div>
                      <div className="text-xs leading-relaxed text-slate-400">
                        {cap.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Spec Strip */}
        <div className="relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-800 pt-5 text-xs text-slate-400">
          <span>INR & GST Ready</span>
          <span>•</span>
          <span>Role-Based Access</span>
          <span>•</span>
          <span>Desktop & Mobile</span>
        </div>
      </aside>

      {/* Mobile Compact Studio Top Bar (< 1024px) */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0b1324] px-4 py-3.5 text-white lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563eb] text-xs font-bold text-white">
            VL
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight">
              VEOMA LABS
            </div>
            <div className="truncate text-[11px] text-slate-400">
              3D Print Operations ERP
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Right Sign-In Workspace */}
      <main className="relative flex flex-1 flex-col justify-center px-4 py-7 sm:px-8 lg:col-span-7 lg:px-12 xl:col-span-6 xl:px-16">
        {/* Desktop Theme Switcher */}
        <div className="hidden lg:block lg:absolute lg:right-8 lg:top-8">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              Sign in to workspace
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              Select your studio role and sign in to access operations.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-xs sm:p-7">
            {/* Segmented Role Control */}
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Workspace Role
                </span>
                <span className="text-xs text-[var(--ink-muted)]">
                  {ROLE_LABELS[selectedRole]}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Workspace role"
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-1 sm:grid-cols-4"
              >
                {ROLES.map((item) => {
                  const active = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedRole(item.role)}
                      className={`min-h-10 rounded-lg px-2 text-xs font-semibold transition-all ${
                        active
                          ? "bg-[var(--surface-card)] text-[var(--accent)] shadow-xs border border-[var(--border-subtle)]"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger)] sm:text-sm"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)] sm:text-sm"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@veomalabs.com"
                    className="min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] pl-10 pr-3.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)] sm:text-sm"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] pl-10 pr-11 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Sign in to workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={() => persistRoleAndEnter()}
                className="min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-panel)] px-4 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] sm:text-sm"
              >
                Continue directly as {ROLE_LABELS[selectedRole]}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
