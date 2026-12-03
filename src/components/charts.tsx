"use client";

import React from "react";
import { formatInr } from "@/lib/finance";

export interface BarSeriesPoint {
  label: string;
  primary: number;
  secondary?: number;
}

export function BarComparisonChart({
  data,
  primaryLabel = "Revenue",
  secondaryLabel = "Expenses",
  height = 220,
}: {
  data: BarSeriesPoint[];
  primaryLabel?: string;
  secondaryLabel?: string;
  height?: number;
}) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.primary, d.secondary ?? 0])
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
          {primaryLabel}
        </span>
        {data.some((d) => d.secondary !== undefined) && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[var(--warning)]" />
            {secondaryLabel}
          </span>
        )}
      </div>

      <div
        className="flex items-end justify-between gap-2 sm:gap-4 pt-3"
        style={{ height }}
      >
        {data.map((point) => {
          const pPct = Math.max(4, Math.round((point.primary / maxVal) * 100));
          const sPct =
            point.secondary !== undefined
              ? Math.max(4, Math.round((point.secondary / maxVal) * 100))
              : 0;

          return (
            <div
              key={point.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
            >
              <div className="flex h-full w-full max-w-[64px] items-end justify-center gap-1">
                <div
                  title={`${point.label} ${primaryLabel}: ${formatInr(point.primary)}`}
                  className="w-full rounded-t-md bg-[var(--accent)] transition-all duration-300"
                  style={{ height: `${pPct}%` }}
                />
                {point.secondary !== undefined && (
                  <div
                    title={`${point.label} ${secondaryLabel}: ${formatInr(point.secondary)}`}
                    className="w-full rounded-t-md bg-[var(--warning)] transition-all duration-300"
                    style={{ height: `${sPct}%` }}
                  />
                )}
              </div>
              <div className="w-full truncate text-center text-[11px] font-medium text-[var(--ink-muted)]">
                {point.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface BreakdownSlice {
  label: string;
  value: number;
  formattedValue: string;
  colorClass?: string;
}

export function HorizontalBreakdown({ items }: { items: BreakdownSlice[] }) {
  const total = Math.max(
    1,
    items.reduce((acc, item) => acc + item.value, 0)
  );

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.round((item.value / total) * 100);
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium text-[var(--ink-secondary)]">
                {item.label}
              </span>
              <span className="shrink-0 tabular-nums text-[var(--ink-primary)] font-semibold">
                {item.formattedValue}{" "}
                <span className="font-normal text-[var(--ink-muted)]">
                  ({pct}%)
                </span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-panel)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  item.colorClass || "bg-[var(--accent)]"
                }`}
                style={{ width: `${Math.max(2, pct)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
