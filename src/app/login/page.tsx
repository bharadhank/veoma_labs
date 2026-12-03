"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { ROLE_LABELS, UserRole } from "@/lib/rbac";

const QUICK_ROLES: Array<{ role: UserRole; email: string }> = [
  { role: "ADMIN", email: "admin@veomalabs.com" },
  { role: "MANAGER", email: "senthil@veomalabs.com" },
  { role: "OPERATOR", email: "vikram@veomalabs.com" },
  { role: "ACCOUNTANT", email: "accounts@veomalabs.com" },
];

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("admin@veomalabs.com");
  const [password, setPassword] = useState("VeomaDemo@2026");
  const [selectedRole, setSelectedRole] = useState<UserRole>("ADMIN");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 4) {
      setError("Enter a valid email and password (min 4 characters).");
      return;
    }
    setError(null);
    router.push("/");
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-[var(--surface-canvas)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-base font-bold text-white shadow-xs">
            VL
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--ink-primary)]">
              Veoma Labs
            </h1>
            <p className="text-sm text-[var(--ink-muted)]">
              3D Printing Operations & Financial ERP
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
              Sign in to studio
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Choose a studio role preset or enter your credentials.
            </p>
          </div>

          <div className="mb-5">
            <div className="mb-2 text-xs font-medium text-[var(--ink-secondary)]">
              Quick role preset
            </div>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ROLES.map((item) => {
                const active = selectedRole === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => {
                      setSelectedRole(item.role);
                      setEmail(item.email);
                    }}
                    className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
                    }`}
                  >
                    {ROLE_LABELS[item.role]}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-[var(--ink-secondary)]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] pl-10 pr-3.5 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-[var(--ink-secondary)]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] pl-10 pr-11 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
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
              className="min-h-11 w-full rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Sign in to workspace
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
