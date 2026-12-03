import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface ModuleScaffoldProps {
  title: string;
  description: string;
  phaseNote: string;
  primaryActionHref?: string;
  primaryActionLabel?: string;
}

export function ModuleScaffold({
  title,
  description,
  phaseNote,
  primaryActionHref,
  primaryActionLabel,
}: ModuleScaffoldProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          {primaryActionHref && primaryActionLabel && (
            <Link
              href={primaryActionHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              {primaryActionLabel}
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-6 sm:p-8">
        <div className="max-w-xl space-y-2">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Module Ready for Phase Implementation
          </h2>
          <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
            {phaseNote}
          </p>
        </div>
      </div>
    </div>
  );
}
