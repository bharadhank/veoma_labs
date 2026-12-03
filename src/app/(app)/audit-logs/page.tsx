"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { Badge, EmptyState, INPUT_CLS, PageHeader } from "@/components/ui";

export default function AuditLogsPage() {
  const { state } = useDemoStore();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.auditLogs;
    return state.auditLogs.filter(
      (a) =>
        a.summary.toLowerCase().includes(q) ||
        a.actorName.toLowerCase().includes(q) ||
        a.entityType.toLowerCase().includes(q) ||
        a.entityId.toLowerCase().includes(q)
    );
  }, [state.auditLogs, query]);

  const actionTone = (action: string) => {
    if (action === "CREATE") return "success";
    if (action === "STATUS_CHANGE" || action === "SETTINGS_UPDATE") return "info";
    if (action === "UPDATE") return "warning";
    return "neutral";
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit Logs"
        subtitle="Immutable chronological trail of financial entries, status changes, and user actions."
      />

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search audit events by actor, entity, or summary..."
            className={`${INPUT_CLS} pl-9`}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No audit events yet"
          description="Actions such as creating orders, logging expenses, adjusting inventory, or updating settings will be recorded here."
        />
      ) : (
        <div className="space-y-3">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={actionTone(entry.action)}>{entry.action}</Badge>
                <span className="text-xs font-semibold text-[var(--ink-primary)]">
                  {entry.entityType} • {entry.entityId}
                </span>
              </div>
              <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                {entry.timestamp}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              {entry.summary}
            </p>
            <div className="mt-1.5 text-xs text-[var(--ink-muted)]">
              Actor: {entry.actorName} ({entry.actorRole})
            </div>

            {(entry.beforeData || entry.afterData) && (
              <pre className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-2.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                {JSON.stringify(
                  {
                    ...(entry.beforeData ? { before: entry.beforeData } : {}),
                    ...(entry.afterData ? { after: entry.afterData } : {}),
                  },
                  null,
                  2
                )}
              </pre>
            )}
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
