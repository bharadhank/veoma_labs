"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export function SkBlock({
  className = "",
  strong = false,
  pill = false,
  circle = false,
  style,
}: {
  className?: string;
  strong?: boolean;
  pill?: boolean;
  circle?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`block ${strong ? "sk-strong" : "sk"} ${
        pill ? "sk-pill" : ""
      } ${circle ? "sk-circle" : ""} ${className}`}
    />
  );
}

export function SkHeaderRow({ hasSecondary = false }: { hasSecondary?: boolean }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="inline-flex h-10 w-full max-w-[240px] items-center justify-between gap-3 rounded-full bg-[var(--sk-strong)]/70 px-3.5">
        <SkBlock strong pill className="h-3.5 w-28" />
        <div className="flex items-center gap-1.5">
          <SkBlock circle className="h-2.5 w-2.5 bg-[var(--sk-surface)]/80" />
          <SkBlock circle className="h-2.5 w-2.5 bg-[var(--sk-surface)]/80" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {hasSecondary && (
          <div className="inline-flex h-10 w-28 items-center justify-center rounded-full border border-[var(--sk-border)] bg-[var(--sk-surface)] px-3">
            <SkBlock pill className="h-3 w-16" />
          </div>
        )}
        <div className="inline-flex h-10 w-32 items-center gap-2 rounded-full bg-[var(--sk-strong)]/80 px-3.5">
          <SkBlock circle className="h-3.5 w-3.5 bg-[var(--sk-surface)]/80" />
          <SkBlock pill className="h-3 w-16 bg-[var(--sk-surface)]/80" />
        </div>
      </div>
    </div>
  );
}

export function SkTableCard({
  columns = 6,
  rows = 5,
  withAvatar = true,
}: {
  columns?: number;
  rows?: number;
  withAvatar?: boolean;
}) {
  return (
    <div className="sk-card overflow-hidden p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <SkBlock pill className="h-5 w-28" />
        <div className="inline-flex h-8 w-20 items-center justify-center rounded-full border border-[var(--sk-border)] bg-[var(--sk-panel)] px-2.5">
          <SkBlock strong pill className="h-2.5 w-11" />
        </div>
      </div>

      {/* Desktop Table Skeleton */}
      <div className="hidden md:block">
        <div
          className="grid gap-4 border-b border-[var(--sk-border)] pb-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, idx) => (
            <SkBlock
              key={idx}
              strong={idx === 0}
              pill
              className="h-3.5 w-20 max-w-full"
            />
          ))}
        </div>

        <div className="divide-y divide-[var(--sk-border)]">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="grid items-center gap-4 py-3.5"
              style={{
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: columns }).map((_, cIdx) => {
                if (withAvatar && cIdx === 2) {
                  return (
                    <div key={cIdx} className="flex items-center gap-2.5">
                      <SkBlock circle className="h-7 w-7" />
                      <SkBlock pill className="h-3.5 w-20" />
                    </div>
                  );
                }
                if (cIdx === columns - 1) {
                  return (
                    <div
                      key={cIdx}
                      className="flex items-center justify-end gap-2"
                    >
                      <SkBlock circle className="h-3 w-3" />
                      <SkBlock pill className="h-3 w-8" />
                    </div>
                  );
                }
                return (
                  <SkBlock
                    key={cIdx}
                    pill
                    className={`h-3.5 ${
                      cIdx === 0 ? "w-24" : cIdx === 1 ? "w-20" : "w-16"
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Card List Skeleton */}
      <div className="space-y-3 md:hidden">
        {Array.from({ length: Math.min(rows, 4) }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="rounded-xl border border-[var(--sk-border)] bg-[var(--sk-panel)] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {withAvatar && <SkBlock circle className="h-7 w-7" />}
                <SkBlock strong pill className="h-3.5 w-24" />
              </div>
              <SkBlock pill className="h-5 w-16" />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <SkBlock pill className="h-3 w-28" />
              <SkBlock pill className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Full-shell skeleton closely reproducing the uploaded reference screenshot
 * during initial hydration before client state is ready.
 */
export function AppShellSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading Veoma Labs workspace"
      className="flex min-h-screen w-full bg-[var(--surface-canvas)]"
    >
      {/* Left Sidebar Skeleton (Desktop 1024px+) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[var(--sk-border)] bg-[var(--sk-surface)] p-4">
        <div className="space-y-6">
          {/* Logo + Company Name */}
          <div className="flex items-center gap-3 px-1 pt-1">
            <SkBlock circle className="h-9 w-9" />
            <SkBlock pill className="h-4 w-24" />
          </div>

          {/* Nav items with nested active group */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 px-2 py-1">
              <SkBlock circle className="h-3.5 w-3.5" />
              <SkBlock pill className="h-3 w-28" />
            </div>

            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-3">
                <SkBlock circle className="h-3.5 w-3.5" />
                <SkBlock pill className="h-3 w-24" />
              </div>
              <SkBlock circle className="h-3.5 w-3.5" />
            </div>

            {/* Active Nested Sub-group */}
            <div className="ml-3.5 space-y-2 border-l border-[var(--sk-border)] pl-3">
              <div className="rounded-lg border border-[var(--sk-border)] bg-[var(--sk-active-bg)] px-2.5 py-2">
                <SkBlock strong pill className="h-3 w-28" />
              </div>
              <div className="px-2.5 py-1.5">
                <SkBlock pill className="h-3 w-24" />
              </div>
              <div className="px-2.5 py-1.5">
                <SkBlock pill className="h-3 w-24" />
              </div>
              <div className="px-2.5 py-1.5">
                <SkBlock pill className="h-3 w-20" />
              </div>
            </div>

            <div className="flex items-center justify-between px-2 py-1 pt-2">
              <div className="flex items-center gap-3">
                <SkBlock circle className="h-3.5 w-3.5" />
                <SkBlock pill className="h-3 w-24" />
              </div>
              <SkBlock circle className="h-3.5 w-3.5" />
            </div>
            <div className="flex items-center gap-3 px-2 py-1">
              <SkBlock circle className="h-3.5 w-3.5" />
              <SkBlock pill className="h-3 w-28" />
            </div>
            <div className="flex items-center gap-3 px-2 py-1">
              <SkBlock circle className="h-3.5 w-3.5" />
              <SkBlock pill className="h-3 w-20" />
            </div>
          </div>
        </div>

        {/* Bottom Profile/Account Card */}
        <div className="rounded-xl border border-[var(--sk-border)] bg-[var(--sk-panel)] p-3.5 space-y-2">
          <SkBlock strong pill className="h-3 w-24" />
          <SkBlock pill className="h-2.5 w-full" />
          <SkBlock pill className="h-2.5 w-11/12" />
          <SkBlock pill className="h-2.5 w-4/5" />
          <div className="pt-2">
            <div className="flex h-9 w-full items-center justify-center rounded-full border border-[var(--sk-border)] bg-[var(--sk-surface)] px-3">
              <SkBlock pill className="h-3 w-24" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Skeleton */}
        <header className="flex h-16 items-center justify-between gap-3 border-b border-[var(--sk-border)] bg-[var(--sk-surface)] px-3 sm:px-5 lg:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <SkBlock className="h-10 w-10 rounded-lg lg:hidden" />
            <SkBlock pill className="h-4 w-20 sm:w-28" />
            <span className="hidden h-5 w-px bg-[var(--sk-border)] sm:block" />
            <SkBlock strong pill className="hidden h-4 w-28 sm:block" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--sk-border)] bg-[var(--sk-panel)]">
              <SkBlock circle className="h-4 w-4" />
            </div>
            <div className="flex h-10 items-center gap-2.5 rounded-full border border-[var(--sk-border)] bg-[var(--sk-panel)] px-2.5 sm:w-44">
              <SkBlock circle strong className="h-6 w-6" />
              <SkBlock pill className="hidden h-3 w-20 sm:block" />
              <SkBlock circle className="ml-auto hidden h-2.5 w-2.5 sm:block" />
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function SkeletonErrorState({
  message = "Failed to load module data.",
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="sk-card flex flex-col items-center justify-center px-5 py-12 text-center"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--danger-soft)] text-[var(--danger)]">
        <AlertCircle className="h-5 w-5" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-[var(--ink-primary)]">
        Unable to load view
      </h2>
      <p className="mt-1 max-w-md text-xs text-[var(--ink-muted)]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
      >
        <RefreshCw className="h-4 w-4" />
        <span>Retry</span>
      </button>
    </div>
  );
}
