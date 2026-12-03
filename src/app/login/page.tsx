"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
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
    <div className="flex min-h-screen w-full flex-col justify-between bg-[var(--surface-canvas)] px-4 py-5 text-[var(--ink-primary)] sm:px-6 sm:py-8 lg:px-10">
      {/* Top Studio Header */}
      <header className="mx-auto flex w-full max-w-[1060px] items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f1715] text-sm font-bold tracking-tight text-white dark:bg-[#ecfdf5] dark:text-[#064e3b]">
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
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-panel)] transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* Main Framed Studio Composition */}
      <main className="mx-auto my-6 w-full max-w-[1060px]">
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm lg:grid lg:grid-cols-12">
          {/* Left Forest-Slate Workshop Plate (Desktop 1024px+) */}
          <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0e1715] p-10 text-[#f3f7f5] lg:col-span-6 lg:flex xl:p-12">
            {/* Subtle sage-slate hairline grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #94a8a1 1px, transparent 1px), linear-gradient(to bottom, #94a8a1 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />

            <div className="relative z-10 space-y-3">
              <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-white">
                Build, cost, and invoice with precision.
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-[#a8bab4]">
                Unified print-farm control for quotes, GST billing, spool
                inventory, workshop expenses, and payroll.
              </p>
            </div>

            {/* Authored Isometric Extruder & Build-Plate Schematic */}
            <div className="relative z-10 my-6 rounded-xl border border-[#1f302b] bg-[#14211e]/90 p-5">
              <svg
                viewBox="0 0 360 190"
                className="h-44 w-full"
                aria-hidden="true"
              >
                {/* Build plate isometric diamond */}
                <polygon
                  points="180,172 320,126 180,82 40,126"
                  fill="#172622"
                  stroke="#2f4740"
                  strokeWidth="1.5"
                />
                {/* Build plate grid lines */}
                <line
                  x1="110"
                  y1="104"
                  x2="250"
                  y2="148"
                  stroke="#243832"
                  strokeWidth="1"
                />
                <line
                  x1="250"
                  y1="104"
                  x2="110"
                  y2="148"
                  stroke="#243832"
                  strokeWidth="1"
                />

                {/* Printed part layered stack */}
                <polygon
                  points="180,144 238,125 180,106 122,125"
                  fill="#162c25"
                  stroke="#059669"
                  strokeWidth="1.5"
                />
                <polygon
                  points="180,132 238,113 180,94 122,113"
                  fill="#19352c"
                  stroke="#10b981"
                  strokeWidth="1.5"
                />
                <polygon
                  points="180,120 238,101 180,82 122,101"
                  fill="#1d3f34"
                  stroke="#34d399"
                  strokeWidth="1.5"
                />

                {/* Extruder carriage & nozzle */}
                <line
                  x1="70"
                  y1="30"
                  x2="290"
                  y2="30"
                  stroke="#3b524b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <rect
                  x="162"
                  y="16"
                  width="36"
                  height="30"
                  rx="4"
                  fill="#182622"
                  stroke="#6f877f"
                  strokeWidth="1.5"
                />
                <polygon
                  points="172,46 188,46 180,68"
                  fill="#059669"
                  stroke="#34d399"
                  strokeWidth="1.2"
                />
                {/* Extruded filament path */}
                <line
                  x1="180"
                  y1="68"
                  x2="180"
                  y2="98"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-3 border-t border-[#1f302b] pt-4 text-xs">
              <div>
                <div className="font-semibold text-[#34d399]">Materials</div>
                <div className="mt-0.5 text-[#93a8a1]">PLA · ABS · PETG · TPU</div>
              </div>
              <div>
                <div className="font-semibold text-[#34d399]">Compliance</div>
                <div className="mt-0.5 text-[#93a8a1]">CGST · SGST · IGST</div>
              </div>
              <div>
                <div className="font-semibold text-[#34d399]">Operations</div>
                <div className="mt-0.5 text-[#93a8a1]">Fleet · Spools · Staff</div>
              </div>
            </div>
          </section>

          {/* Right Sign-In Form */}
          <section className="p-5 sm:p-8 lg:col-span-6 lg:p-10 xl:p-12">
            <div className="mb-6">
              <h2 className="text-xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
                Sign in to workspace
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Choose your role and enter your studio credentials.
              </p>
            </div>

            {/* Segmented Role Control */}
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Workspace Role
                </span>
                <span className="text-xs font-medium text-[var(--accent-text)]">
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
                          ? "border border-[var(--accent)]/35 bg-[var(--surface-card)] text-[var(--accent-text)] shadow-xs"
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
          </section>
        </div>
      </main>

      {/* Bottom Compact Footer */}
      <footer className="mx-auto flex w-full max-w-[1060px] flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span>Veoma Labs Operations Suite</span>
        <span>PLA · ABS · PETG · TPU · GST Ready</span>
      </footer>
    </div>
  );
}
