"use client";

import React from "react";
import {
  SkBlock,
  SkHeaderRow,
  SkTableCard,
} from "@/components/skeletons/primitives";

/**
 * 1. Dashboard Skeleton — reproduces the reference screenshot layout:
 *    - Top heading + action pill
 *    - Left (8 cols): 2 metric cards + line-graph chart card with segmented filter & tooltip
 *    - Right (4 cols): 2x2 grid of thumbnail cards
 *    - Bottom: full-width table skeleton
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Dashboard">
      <SkHeaderRow />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Column: 2 Metric Cards + Graph Card */}
        <div className="space-y-4 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[0, 1].map((idx) => (
              <div key={idx} className="sk-card p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <SkBlock pill className="h-4 w-28" />
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--sk-border)] bg-[var(--sk-panel)]">
                    <SkBlock circle strong className="h-2.5 w-2.5" />
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-2.5">
                  <SkBlock strong pill className="h-5 w-16" />
                  <div className="flex h-6 w-12 items-center justify-center rounded-full border border-[var(--sk-strong)] px-2">
                    <SkBlock pill className="h-2.5 w-6" />
                  </div>
                  <SkBlock pill className="h-2.5 w-14" />
                </div>
              </div>
            ))}
          </div>

          {/* Chart Card */}
          <div className="sk-card p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <SkBlock pill className="h-4 w-24" />
                <SkBlock pill className="h-2.5 w-36" />
              </div>
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--sk-border)] bg-[var(--sk-panel)] p-1">
                <SkBlock pill className="h-5 w-10" />
                <div className="rounded-full border border-[var(--sk-strong)] bg-[var(--sk-surface)] px-2.5 py-1">
                  <SkBlock strong pill className="h-3 w-8" />
                </div>
                <SkBlock pill className="h-5 w-10" />
                <SkBlock pill className="hidden h-5 w-10 sm:block" />
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              {/* Y-axis ticks */}
              <div className="flex flex-col justify-between py-2">
                {[0, 1, 2, 3, 4, 5].map((t) => (
                  <SkBlock key={t} pill className="h-2.5 w-7" />
                ))}
              </div>

              {/* Graph Canvas */}
              <div className="relative min-w-0 flex-1 overflow-hidden rounded-xl border border-[var(--sk-border)] bg-[var(--sk-panel)]/70 p-3">
                <svg
                  viewBox="0 0 420 150"
                  className="h-40 w-full sm:h-48"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="skAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="currentColor"
                        stopOpacity="0.10"
                      />
                      <stop
                        offset="100%"
                        stopColor="currentColor"
                        stopOpacity="0.0"
                      />
                    </linearGradient>
                  </defs>
                  {/* Subtle horizontal gridlines */}
                  {[30, 60, 90, 120].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="420"
                      y2={y}
                      stroke="var(--sk-border)"
                      strokeWidth="1"
                    />
                  ))}
                  {/* Vertical crosshair */}
                  <line
                    x1="252"
                    y1="8"
                    x2="252"
                    y2="145"
                    stroke="var(--sk-strong)"
                    strokeWidth="1"
                  />
                  {/* Secondary muted line */}
                  <polyline
                    fill="none"
                    stroke="var(--sk-base)"
                    strokeWidth="2"
                    points="0,78 45,58 88,58 115,38 158,38 182,62 215,62 252,88 292,88 335,62 385,62 420,90"
                  />
                  {/* Primary area + line */}
                  <polygon
                    fill="url(#skAreaGrad)"
                    className="text-[var(--ink-muted)]"
                    points="0,108 38,108 62,82 95,82 125,112 152,112 178,132 212,132 252,95 298,104 335,104 360,72 390,72 420,115 420,150 0,150"
                  />
                  <polyline
                    fill="none"
                    stroke="var(--sk-strong)"
                    strokeWidth="2"
                    points="0,108 38,108 62,82 95,82 125,112 152,112 178,132 212,132 252,95 298,104 335,104 360,72 390,72 420,115"
                  />
                  <circle
                    cx="252"
                    cy="95"
                    r="4"
                    fill="var(--sk-surface)"
                    stroke="var(--sk-strong)"
                    strokeWidth="2"
                  />
                </svg>

                {/* Floating tooltip skeleton */}
                <div className="absolute left-[46%] top-7 hidden rounded-lg border border-[var(--sk-border)] bg-[var(--sk-surface)] p-2 shadow-xs sm:block">
                  <div className="flex items-center gap-1.5">
                    <SkBlock circle strong className="h-2 w-2" />
                    <SkBlock pill className="h-2 w-6" />
                    <SkBlock pill className="h-2 w-9" />
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <SkBlock circle className="h-2 w-2" />
                    <SkBlock pill className="h-2 w-6" />
                    <SkBlock pill className="h-2 w-9" />
                  </div>
                </div>
              </div>
            </div>

            {/* X-axis dots */}
            <div className="mt-3 flex items-center justify-between pl-10 pr-2">
              {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                <SkBlock key={d} circle className="h-2.5 w-2.5" />
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: 2x2 Thumbnail Grid */}
        <div className="sk-card flex flex-col p-4 sm:p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <SkBlock pill className="h-4 w-24" />
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--sk-border)] bg-[var(--sk-panel)]">
              <SkBlock circle strong className="h-2.5 w-2.5" />
            </div>
          </div>
          <div className="grid flex-1 grid-cols-1 gap-3.5 min-[375px]:grid-cols-2">
            {[0, 1, 2, 3].map((card) => (
              <div key={card} className="space-y-2">
                <SkBlock className="aspect-[4/3] w-full rounded-lg" />
                <SkBlock strong pill className="h-3 w-3/4" />
                <SkBlock pill className="h-2.5 w-full" />
                <SkBlock pill className="h-5 w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Table Skeleton */}
      <SkTableCard columns={6} rows={4} withAvatar />
    </div>
  );
}

/**
 * 2. Orders Skeleton — search bar, 6 status filter pills, 8-column table / mobile cards
 */
export function OrdersSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Orders">
      <SkHeaderRow />
      <div className="sk-card space-y-3 p-4">
        <SkBlock className="h-11 w-full rounded-lg" />
        <div className="flex flex-wrap gap-2">
          {[80, 96, 110, 118, 86, 86].map((w, idx) => (
            <SkBlock
              key={idx}
              strong={idx === 0}
              className="h-9 rounded-lg"
              style={{ width: w }}
            />
          ))}
        </div>
      </div>
      <SkTableCard columns={7} rows={5} withAvatar={false} />
    </div>
  );
}

/**
 * 3. Order Details Skeleton
 */
export function OrderDetailsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Order Details">
      <SkHeaderRow hasSecondary />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-card space-y-3 p-4 sm:p-5">
            <SkBlock pill className="h-3.5 w-28" />
            <SkBlock strong pill className="h-5 w-44" />
            <SkBlock pill className="h-3 w-36" />
            <SkBlock pill className="h-3 w-32" />
          </div>
        ))}
      </div>
      <SkTableCard columns={5} rows={3} withAvatar={false} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="sk-card space-y-3 p-4 sm:p-5">
          <SkBlock strong pill className="h-4 w-32" />
          <SkBlock className="h-14 w-full rounded-lg" />
          <SkBlock className="h-14 w-full rounded-lg" />
        </div>
        <div className="sk-card space-y-3 p-4 sm:p-5">
          <SkBlock strong pill className="h-4 w-36" />
          <div className="grid grid-cols-2 gap-3">
            <SkBlock className="h-28 w-full rounded-lg" />
            <SkBlock className="h-28 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 4. Order Form (Create / Edit Order) Skeleton
 */
export function OrderFormSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Order Form">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="sk-card p-4 sm:p-5">
            <SkBlock strong pill className="mb-4 h-4 w-32" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-1.5">
                  <SkBlock pill className="h-3 w-24" />
                  <SkBlock className="h-11 w-full rounded-lg" />
                </div>
              ))}
            </div>
          </div>
          <div className="sk-card space-y-3 p-4 sm:p-5">
            <SkBlock strong pill className="h-4 w-36" />
            <SkBlock className="h-36 w-full rounded-xl" />
          </div>
        </div>
        <div className="sk-card h-fit space-y-3 p-4 sm:p-5">
          <SkBlock strong pill className="h-4 w-32" />
          <SkBlock className="h-11 w-full rounded-lg" />
          <SkBlock className="h-11 w-full rounded-lg" />
          <SkBlock pill className="h-4 w-full" />
          <SkBlock strong className="h-11 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Production Cost Calculator Skeleton
 */
export function CalculatorSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Calculator">
      <SkHeaderRow />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="sk-card space-y-2 p-3">
            <SkBlock strong={i === 0} pill className="h-4 w-14" />
            <SkBlock pill className="h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="sk-card space-y-4 p-4 sm:p-5 lg:col-span-2">
          <SkBlock strong pill className="h-4 w-40" />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="space-y-1.5">
                <SkBlock pill className="h-3 w-24" />
                <SkBlock className="h-11 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>
        <div className="sk-card space-y-4 p-4 sm:p-5">
          <SkBlock strong pill className="h-4 w-36" />
          {[0, 1, 2, 3].map((b) => (
            <div key={b} className="space-y-1.5">
              <div className="flex justify-between">
                <SkBlock pill className="h-3 w-28" />
                <SkBlock pill className="h-3 w-16" />
              </div>
              <SkBlock pill className="h-2 w-full" />
            </div>
          ))}
          <SkBlock strong className="mt-4 h-11 w-full rounded-lg" />
        </div>
      </div>
      <SkTableCard columns={6} rows={4} withAvatar={false} />
    </div>
  );
}

/**
 * 6. Customers Skeleton
 */
export function CustomersSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Customers">
      <SkHeaderRow />
      <div className="sk-card p-4">
        <SkBlock className="h-11 w-full rounded-lg" />
      </div>
      <SkTableCard columns={6} rows={5} withAvatar />
    </div>
  );
}

/**
 * 7. Daily Expenses Skeleton
 */
export function ExpensesSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Daily Expenses">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-card space-y-2.5 p-4 sm:p-5">
            <SkBlock pill className="h-3 w-32" />
            <SkBlock strong pill className="h-7 w-28" />
            <SkBlock pill className="h-3 w-24" />
          </div>
        ))}
      </div>
      <SkTableCard columns={6} rows={5} withAvatar={false} />
    </div>
  );
}

/**
 * 8. Workshops Skeleton
 */
export function WorkshopsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Workshops">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="sk-card space-y-4 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <SkBlock className="h-10 w-10 rounded-lg" />
                <div className="space-y-1.5">
                  <SkBlock strong pill className="h-4 w-44" />
                  <SkBlock pill className="h-3 w-36" />
                </div>
              </div>
              <SkBlock pill className="h-5 w-16" />
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-[var(--sk-border)] pt-4 sm:grid-cols-4">
              {[0, 1, 2, 3].map((stat) => (
                <div key={stat} className="space-y-1.5">
                  <SkBlock pill className="h-2.5 w-14" />
                  <SkBlock strong pill className="h-4 w-16" />
                </div>
              ))}
            </div>
            <SkBlock className="h-9 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 9. Inventory Skeleton
 */
export function InventorySkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Inventory">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-card space-y-2 p-4 sm:p-5">
            <SkBlock pill className="h-3 w-28" />
            <SkBlock strong pill className="h-7 w-24" />
            <SkBlock pill className="h-3 w-32" />
          </div>
        ))}
      </div>
      <SkTableCard columns={6} rows={6} withAvatar={false} />
    </div>
  );
}

/**
 * 10. Printers Skeleton
 */
export function PrintersSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Printers">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-card space-y-2 p-4 sm:p-5">
            <SkBlock pill className="h-3 w-28" />
            <SkBlock strong pill className="h-7 w-24" />
            <SkBlock pill className="h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4].map((p) => (
          <div key={p} className="sk-card space-y-4 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <SkBlock strong pill className="h-4 w-36" />
                <SkBlock pill className="h-3 w-28" />
              </div>
              <SkBlock pill className="h-5 w-20" />
            </div>
            <SkBlock className="h-14 w-full rounded-lg" />
            <div className="grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="space-y-1">
                  <SkBlock pill className="h-2.5 w-16" />
                  <SkBlock pill className="h-3.5 w-24" />
                </div>
              ))}
            </div>
            <SkBlock className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 11. GST Management Skeleton
 */
export function GstSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading GST Management">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="sk-card space-y-2 p-4 sm:p-5">
            <SkBlock pill className="h-3 w-28" />
            <SkBlock strong pill className="h-7 w-28" />
            <SkBlock pill className="h-3 w-36" />
          </div>
        ))}
      </div>
      <SkTableCard columns={7} rows={5} withAvatar={false} />
    </div>
  );
}

/**
 * 12. Employees & Salaries Skeleton
 */
export function EmployeesSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Employees">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-card space-y-2 p-4 sm:p-5">
            <SkBlock pill className="h-3 w-28" />
            <SkBlock strong pill className="h-7 w-28" />
            <SkBlock pill className="h-3 w-32" />
          </div>
        ))}
      </div>
      <SkTableCard columns={6} rows={4} withAvatar />
    </div>
  );
}

/**
 * 13. Financial Reports Skeleton
 */
export function ReportsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Financial Reports">
      <SkHeaderRow />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="sk-card space-y-2 p-4 sm:p-5">
            <SkBlock pill className="h-3 w-32" />
            <SkBlock strong pill className="h-7 w-28" />
            <SkBlock pill className="h-3 w-36" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="sk-card space-y-4 p-4 sm:p-5 lg:col-span-2">
          <SkBlock strong pill className="h-4 w-44" />
          <div className="flex h-48 items-end justify-between gap-3 pt-4">
            {[55, 72, 65, 92, 84, 78].map((pct, i) => (
              <div key={i} className="flex h-full flex-1 items-end gap-1.5">
                <SkBlock
                  strong
                  className="w-full rounded-t-md"
                  style={{ height: `${pct}%` }}
                />
                <SkBlock
                  className="w-full rounded-t-md"
                  style={{ height: `${Math.max(25, pct - 24)}%` }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="sk-card space-y-4 p-4 sm:p-5">
          <SkBlock strong pill className="h-4 w-28" />
          {[80, 62, 48, 35, 22].map((w, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between">
                <SkBlock pill className="h-3 w-24" />
                <SkBlock pill className="h-3 w-16" />
              </div>
              <SkBlock pill className="h-2" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
      <SkTableCard columns={5} rows={4} withAvatar={false} />
    </div>
  );
}

/**
 * 14. User Management Skeleton
 */
export function UsersSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading User Management">
      <SkHeaderRow />
      <SkTableCard columns={5} rows={4} withAvatar />
      <SkTableCard columns={6} rows={6} withAvatar={false} />
    </div>
  );
}

/**
 * 15. Audit Logs Skeleton
 */
export function AuditLogsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Audit Logs">
      <SkHeaderRow />
      <div className="sk-card p-4">
        <SkBlock className="h-11 w-full rounded-lg" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="sk-card space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SkBlock strong pill className="h-5 w-20" />
                <SkBlock pill className="h-3.5 w-36" />
              </div>
              <SkBlock pill className="h-3 w-28" />
            </div>
            <SkBlock pill className="h-4 w-3/4" />
            <SkBlock pill className="h-3 w-40" />
            {i < 2 && <SkBlock className="h-16 w-full rounded-lg" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 16. Settings Skeleton
 */
export function SettingsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading Settings">
      <SkHeaderRow />
      <div className="sk-card space-y-4 p-4 sm:p-5">
        <SkBlock strong pill className="h-4 w-40" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <SkBlock pill className="h-3 w-28" />
              <SkBlock className="h-11 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
      <div className="sk-card space-y-4 p-4 sm:p-5">
        <SkBlock strong pill className="h-4 w-44" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <SkBlock pill className="h-3 w-28" />
              <SkBlock className="h-11 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Route-aware skeleton resolver matching every destination module.
 */
export function ModuleSkeletonRouter({ pathname }: { pathname: string }) {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/") return <DashboardSkeleton />;
  if (clean === "/orders") return <OrdersSkeleton />;
  if (clean === "/orders/view") return <OrderDetailsSkeleton />;
  if (clean === "/orders/new" || clean === "/orders/edit") {
    return <OrderFormSkeleton />;
  }
  if (clean === "/calculator") return <CalculatorSkeleton />;
  if (clean === "/customers") return <CustomersSkeleton />;
  if (clean === "/expenses") return <ExpensesSkeleton />;
  if (clean === "/workshops") return <WorkshopsSkeleton />;
  if (clean === "/inventory") return <InventorySkeleton />;
  if (clean === "/printers") return <PrintersSkeleton />;
  if (clean === "/gst") return <GstSkeleton />;
  if (clean === "/employees") return <EmployeesSkeleton />;
  if (clean === "/reports") return <ReportsSkeleton />;
  if (clean === "/users") return <UsersSkeleton />;
  if (clean === "/audit-logs") return <AuditLogsSkeleton />;
  if (clean === "/settings") return <SettingsSkeleton />;

  return <DashboardSkeleton />;
}
