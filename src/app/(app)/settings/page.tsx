"use client";

import React, { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { useDemoStore } from "@/components/demo-store";
import { BusinessSettings } from "@/lib/demo-data";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  INPUT_CLS,
  LABEL_CLS,
  PageHeader,
} from "@/components/ui";

export default function SettingsPage() {
  const { state, updateSettings, resetDemoData } = useDemoStore();
  const [draft, setDraft] = useState<BusinessSettings | null>(null);

  const form = draft ?? state.settings;
  const setForm = (next: BusinessSettings) => {
    setDraft(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setDraft(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Business identity, GSTIN state code, invoice numbering, and production costing defaults."
        actions={
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setDraft(null);
            }}
            className={BTN_SECONDARY}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear Workspace Data</span>
          </button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <h2 className="mb-4 text-sm font-semibold">Company & GST Profile</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Business Display Name</label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Legal Entity Name</label>
              <input
                type="text"
                value={form.legalName}
                onChange={(e) => setForm({ ...form, legalName: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>GSTIN</label>
              <input
                type="text"
                value={form.gstin}
                onChange={(e) =>
                  setForm({ ...form, gstin: e.target.value.toUpperCase() })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>State & Code</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={form.stateName}
                  onChange={(e) =>
                    setForm({ ...form, stateName: e.target.value })
                  }
                  className={`${INPUT_CLS} col-span-2`}
                />
                <input
                  type="text"
                  value={form.stateCode}
                  onChange={(e) =>
                    setForm({ ...form, stateCode: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>Studio Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Operations Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLS}>Registered Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5">
          <h2 className="mb-4 text-sm font-semibold">
            Default Billing & Costing Rates
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={LABEL_CLS}>Invoice Prefix</label>
              <input
                type="text"
                value={form.invoicePrefix}
                onChange={(e) =>
                  setForm({ ...form, invoicePrefix: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Default GST Rate (%)</label>
              <input
                type="number"
                value={form.defaultGstRate}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultGstRate: Number(e.target.value) || 0,
                  })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Electricity Tariff (₹/kWh)</label>
              <input
                type="number"
                step="0.1"
                value={form.defaultElectricityRate}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultElectricityRate: Number(e.target.value) || 0,
                  })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Labor Rate (₹/hr)</label>
              <input
                type="number"
                value={form.defaultLaborRatePerHr}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultLaborRatePerHr: Number(e.target.value) || 0,
                  })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Default Wastage (%)</label>
              <input
                type="number"
                step="0.5"
                value={form.defaultWastagePct}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultWastagePct: Number(e.target.value) || 0,
                  })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Default Markup Margin (%)</label>
              <input
                type="number"
                value={form.defaultMarginPct}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultMarginPct: Number(e.target.value) || 0,
                  })
                }
                className={INPUT_CLS}
              />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <span
            className={`text-xs font-medium ${
              draft !== null
                ? "text-[var(--warning)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            {draft !== null ? "Unsaved changes" : "All settings saved"}
          </span>
          <button type="submit" className={BTN_PRIMARY}>
            <Save className="h-4 w-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
