"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  Check,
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
import { saveWorkspaceDoc } from "@/lib/firestore-store";
import { AuditEntry } from "@/lib/demo-data";

const ROLE_OPTIONS: Array<{
  role: UserRole;
  shortLabel: string;
  scope: string;
}> = [
  {
    role: "ADMIN",
    shortLabel: "Admin",
    scope: "Full studio, GST, payroll & settings",
  },
  {
    role: "MANAGER",
    shortLabel: "Manager",
    scope: "Orders, workshops, printers & inventory",
  },
  {
    role: "OPERATOR",
    shortLabel: "Operator",
    scope: "Print queue, costing & daily expenses",
  },
  {
    role: "ACCOUNTANT",
    shortLabel: "Accountant",
    scope: "GST filings, expenses, salaries & P&L",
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

  const persistRoleAndEnter = async (targetEmail?: string) => {
    const cleanEmail = targetEmail?.trim() || "";
    const displayName =
      (cleanEmail
        ? cleanEmail.split("@")[0].replace(/[._-]+/g, " ")
        : ROLE_LABELS[selectedRole]) || ROLE_LABELS[selectedRole];
    const loginAudit: AuditEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      actorName: displayName,
      actorRole: selectedRole,
      action: "LOGIN",
      entityType: "Session",
      entityId: cleanEmail || selectedRole,
      summary: cleanEmail
        ? `Signed in as ${displayName} (${cleanEmail}, ${ROLE_LABELS[selectedRole]})`
        : `Entered studio directly as ${ROLE_LABELS[selectedRole]}`,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      const existingLogs = Array.isArray(parsed.auditLogs)
        ? (parsed.auditLogs as AuditEntry[])
        : [];
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...parsed,
          activeRole: selectedRole,
          activeUserName: displayName,
          activeEmail: cleanEmail || undefined,
          auditLogs: [loginAudit, ...existingLogs],
        })
      );
    } catch {
      // Ignore storage errors
    }
    await Promise.race([
      saveWorkspaceDoc("auditLogs", loginAudit.id, {
        ...loginAudit,
        _sortMs: Date.now(),
      }),
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ]);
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
    void persistRoleAndEnter(cleanEmail);
  };

  return (
    <div
      className="relative flex min-h-screen w-full flex-col justify-between bg-[var(--surface-canvas)] px-4 py-5 text-[var(--ink-primary)] sm:px-6 sm:py-8 lg:px-10"
      style={{
        backgroundImage:
          "radial-gradient(var(--border-strong) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      {/* Top Studio Header */}
      <header className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-bold tracking-tight text-white shadow-xs">
            VL
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-[var(--ink-primary)] sm:text-base">
              Veoma Labs
            </div>
            <div className="truncate text-xs text-[var(--ink-muted)]">
              3D Printing Operations & Financial ERP
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-xs transition-colors hover:bg-[var(--surface-panel)]"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* Main Open Editorial Two-Zone Canvas */}
      <main className="mx-auto my-6 w-full max-w-[1080px]">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Zone (Desktop): Editorial Intro + Interactive Role Cards */}
          <section className="hidden space-y-7 lg:col-span-6 lg:block">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold leading-[1.14] tracking-tight text-[var(--ink-primary)] xl:text-4xl">
                Precision ERP for 3D printing studios.
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)] xl:text-base">
                Control quotes, customer orders, GST compliance, printer fleet
                hours, filament inventory, and team payroll in one workspace.
              </p>
            </div>

            {/* Interactive 2x2 Role Selector Cards */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Choose Access Role
              </div>
              <div
                role="radiogroup"
                aria-label="Workspace role"
                className="grid grid-cols-2 gap-3"
              >
                {ROLE_OPTIONS.map((item) => {
                  const active = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedRole(item.role)}
                      className={`flex flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-[var(--accent)] bg-[var(--surface-card)] shadow-sm ring-1 ring-[var(--accent)]/25"
                          : "border-[var(--border-subtle)] bg-[var(--surface-card)]/75 hover:border-[var(--border-strong)] hover:bg-[var(--surface-card)]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            active
                              ? "text-[var(--accent-text)]"
                              : "text-[var(--ink-primary)]"
                          }`}
                        >
                          {ROLE_LABELS[item.role]}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            active
                              ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                              : "border-[var(--border-strong)] bg-transparent"
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                      </div>
                      <span className="mt-1.5 text-xs leading-snug text-[var(--ink-muted)]">
                        {item.scope}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Studio Capabilities Strip */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[var(--ink-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Calculator className="h-4 w-4 text-[var(--accent-text)]" />
                PLA · ABS · PETG · TPU Costing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ReceiptIndianRupee className="h-4 w-4 text-[var(--accent-text)]" />
                CGST · SGST · IGST
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-[var(--accent-text)]" />
                Fleet & Ledgers
              </span>
            </div>
          </section>

          {/* Right Zone: Focused Sign-In Card */}
          <section className="mx-auto w-full max-w-[440px] lg:col-span-6 lg:max-w-none">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-md sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                    Sign in to workspace
                  </h2>
                  <p className="mt-1 text-xs text-[var(--ink-muted)] sm:text-sm">
                    Signing in as{" "}
                    <span className="font-semibold text-[var(--accent-text)]">
                      {ROLE_LABELS[selectedRole]}
                    </span>
                  </p>
                </div>
              </div>

              {/* Mobile Role Pills (< 1024px) */}
              <div
                role="radiogroup"
                aria-label="Workspace role mobile"
                className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-1 sm:grid-cols-4 lg:hidden"
              >
                {ROLE_OPTIONS.map((item) => {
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
                          ? "border border-[var(--accent)]/35 bg-[var(--surface-card)] text-[var(--accent-text)] shadow-xs"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {item.shortLabel}
                    </button>
                  );
                })}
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
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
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
                  onClick={() => void persistRoleAndEnter()}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-panel)] px-4 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] sm:text-sm"
                >
                  Continue directly as {ROLE_LABELS[selectedRole]}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Compact Footer */}
      <footer className="mx-auto flex w-full max-w-[1080px] flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span>Veoma Labs Operations Suite</span>
        <span>PLA · ABS · PETG · TPU · GST Ready</span>
      </footer>
    </div>
  );
}
