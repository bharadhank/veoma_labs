"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import {
  BusinessSettings,
  CostEstimateRecord,
  Customer,
  DailyExpense,
  DemoState,
  DemoUser,
  Employee,
  INITIAL_DEMO_STATE,
  InventoryItem,
  Order,
  OrderPayment,
  OrderStatus,
  Printer,
  PrinterStatus,
  Workshop,
} from "@/lib/demo-data";
import { UserRole } from "@/lib/rbac";

const STORAGE_KEY = "veoma-labs-ui-v2";
const LEGACY_STORAGE_KEY = "veoma-labs-ui-demo-v1";

interface ToastMessage {
  id: string;
  text: string;
  tone?: "success" | "info";
}

interface DemoStoreContextValue {
  state: DemoState;
  hydrated: boolean;
  notify: (text: string, tone?: "success" | "info") => void;
  setActiveRole: (role: UserRole, userName?: string) => void;
  addOrder: (order: Omit<Order, "id" | "orderNumber" | "invoiceNumber">) => Order;
  updateOrder: (orderId: string, patch: Partial<Omit<Order, "id" | "orderNumber" | "invoiceNumber">>) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  recordOrderPayment: (orderId: string, payment: Omit<OrderPayment, "id">) => void;
  saveEstimate: (est: Omit<CostEstimateRecord, "id" | "estimateNumber" | "createdAt">) => void;
  addCustomer: (customer: Omit<Customer, "id" | "code">) => Customer;
  addExpense: (expense: Omit<DailyExpense, "id" | "expenseNumber">) => void;
  addWorkshop: (workshop: Omit<Workshop, "id">) => void;
  addPrinter: (printer: Omit<Printer, "id">) => void;
  addEmployee: (employee: Omit<Employee, "id" | "employeeCode">) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id">) => void;
  adjustInventoryStock: (itemId: string, delta: number, reason: string) => void;
  updatePrinterStatus: (printerId: string, status: PrinterStatus) => void;
  toggleSalaryPaid: (employeeId: string) => void;
  addUser: (user: Omit<DemoUser, "id" | "lastLoginAt">) => void;
  toggleUserActive: (userId: string) => void;
  updateSettings: (settings: BusinessSettings) => void;
  resetDemoData: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed && parsed.orders && parsed.settings) {
          setState({
            ...INITIAL_DEMO_STATE,
            ...parsed,
            savedEstimates:
              parsed.savedEstimates ?? INITIAL_DEMO_STATE.savedEstimates,
          });
        }
      }
    } catch {
      // Fall back to clean empty state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const notify = (text: string, tone: "success" | "info" = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const nowStamp = () =>
    new Date().toISOString().replace("T", " ").slice(0, 19);

  const setActiveRole = (role: UserRole, userName?: string) => {
    setState((prev) => ({
      ...prev,
      activeRole: role,
      activeUserName: userName ?? prev.activeUserName,
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actorName: userName ?? prev.activeUserName,
          actorRole: role,
          action: "LOGIN",
          entityType: "Session",
          entityId: role,
          summary: `Switched UI preview role to ${role}`,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const addOrder = (
    input: Omit<Order, "id" | "orderNumber" | "invoiceNumber">
  ): Order => {
    const seq = String(state.orders.length + 1).padStart(4, "0");
    const newOrder: Order = {
      ...input,
      id: `ord-${Date.now()}`,
      orderNumber: `VL-${new Date().getFullYear()}-${seq}`,
      invoiceNumber: `INV-${state.settings.invoicePrefix}-${seq}`,
    };
    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actorName: prev.activeUserName,
          actorRole: prev.activeRole,
          action: "CREATE",
          entityType: "Order",
          entityId: newOrder.orderNumber,
          summary: `Created order ${newOrder.orderNumber} (${newOrder.items.length} line items)`,
        },
        ...prev.auditLogs,
      ],
    }));
    notify(`Order ${newOrder.orderNumber} created`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        auditLogs: target
          ? [
              {
                id: `aud-${Date.now()}`,
                timestamp: nowStamp(),
                actorName: prev.activeUserName,
                actorRole: prev.activeRole,
                action: "STATUS_CHANGE",
                entityType: "Order",
                entityId: target.orderNumber,
                summary: `Changed ${target.orderNumber} status from ${target.status} to ${status}`,
                beforeData: { status: target.status },
                afterData: { status },
              },
              ...prev.auditLogs,
            ]
          : prev.auditLogs,
      };
    });
    notify(`Order status updated to ${status.replaceAll("_", " ")}`);
  };

  const recordOrderPayment = (
    orderId: string,
    payment: Omit<OrderPayment, "id">
  ) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                payments: [
                  ...o.payments,
                  { ...payment, id: `pay-${Date.now()}` },
                ],
              }
            : o
        ),
        auditLogs: target
          ? [
              {
                id: `aud-${Date.now()}`,
                timestamp: nowStamp(),
                actorName: prev.activeUserName,
                actorRole: prev.activeRole,
                action: "CREATE",
                entityType: "OrderPayment",
                entityId: target.orderNumber,
                summary: `Recorded ₹${payment.amount.toFixed(2)} via ${payment.method} on ${target.orderNumber}`,
                afterData: payment as unknown as Record<string, unknown>,
              },
              ...prev.auditLogs,
            ]
          : prev.auditLogs,
      };
    });
    notify("Payment recorded in order ledger");
  };

  const addCustomer = (input: Omit<Customer, "id" | "code">): Customer => {
    const newCust: Customer = {
      ...input,
      id: `cust-${Date.now()}`,
      code: `CUST-00${state.customers.length + 1}`,
    };
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actorName: prev.activeUserName,
          actorRole: prev.activeRole,
          action: "CREATE",
          entityType: "Customer",
          entityId: newCust.code,
          summary: `Added customer ${newCust.name}`,
        },
        ...prev.auditLogs,
      ],
    }));
    notify(`Customer ${newCust.name} added`);
    return newCust;
  };

  const addExpense = (input: Omit<DailyExpense, "id" | "expenseNumber">) => {
    const seq = String(state.expenses.length + 1).padStart(4, "0");
    const num = `EXP-${new Date().getFullYear()}-${seq}`;
    setState((prev) => ({
      ...prev,
      expenses: [
        { ...input, id: `exp-${Date.now()}`, expenseNumber: num },
        ...prev.expenses,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actorName: prev.activeUserName,
          actorRole: prev.activeRole,
          action: "CREATE",
          entityType: "DailyExpense",
          entityId: num,
          summary: `Logged expense ${num}: ${input.title} (₹${input.totalAmount.toFixed(2)})`,
        },
        ...prev.auditLogs,
      ],
    }));
    notify(`Expense ${num} recorded`);
  };

  const addWorkshop = (input: Omit<Workshop, "id">) => {
    setState((prev) => ({
      ...prev,
      workshops: [...prev.workshops, { ...input, id: `ws-${Date.now()}` }],
    }));
    notify(`Workshop ${input.name} added`);
  };

  const adjustInventoryStock = (
    itemId: string,
    delta: number,
    reason: string
  ) => {
    setState((prev) => {
      const item = prev.inventory.find((i) => i.id === itemId);
      return {
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.id === itemId
            ? { ...i, currentStock: Math.max(0, i.currentStock + delta) }
            : i
        ),
        auditLogs: item
          ? [
              {
                id: `aud-${Date.now()}`,
                timestamp: nowStamp(),
                actorName: prev.activeUserName,
                actorRole: prev.activeRole,
                action: "UPDATE",
                entityType: "InventoryItem",
                entityId: item.sku,
                summary: `${delta >= 0 ? "+" : ""}${delta} ${item.unit} on ${item.sku} (${reason})`,
              },
              ...prev.auditLogs,
            ]
          : prev.auditLogs,
      };
    });
    notify("Inventory stock updated");
  };

  const updatePrinterStatus = (printerId: string, status: PrinterStatus) => {
    setState((prev) => ({
      ...prev,
      printers: prev.printers.map((p) =>
        p.id === printerId ? { ...p, status } : p
      ),
    }));
    notify(`Printer status set to ${status}`);
  };

  const toggleSalaryPaid = (employeeId: string) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === employeeId
          ? { ...e, salaryPaidForMonth: !e.salaryPaidForMonth }
          : e
      ),
    }));
    notify("Salary payout status updated");
  };

  const addUser = (input: Omit<DemoUser, "id" | "lastLoginAt">) => {
    setState((prev) => ({
      ...prev,
      users: [
        ...prev.users,
        {
          ...input,
          id: `usr-${Date.now()}`,
          lastLoginAt: "Invited (pending)",
        },
      ],
    }));
    notify(`User ${input.name} added`);
  };

  const toggleUserActive = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, isActive: !u.isActive } : u
      ),
    }));
    notify("User access updated");
  };

  const updateSettings = (settings: BusinessSettings) => {
    setState((prev) => ({
      ...prev,
      settings,
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStamp(),
          actorName: prev.activeUserName,
          actorRole: prev.activeRole,
          action: "SETTINGS_UPDATE",
          entityType: "BusinessSetting",
          entityId: "default",
          summary: "Updated Veoma Labs business & costing settings",
        },
        ...prev.auditLogs,
      ],
    }));
    notify("Settings saved");
  };

  const updateOrder = (
    orderId: string,
    patch: Partial<Omit<Order, "id" | "orderNumber" | "invoiceNumber">>
  ) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, ...patch } : o
        ),
        auditLogs: target
          ? [
              {
                id: `aud-${Date.now()}`,
                timestamp: nowStamp(),
                actorName: prev.activeUserName,
                actorRole: prev.activeRole,
                action: "UPDATE",
                entityType: "Order",
                entityId: target.orderNumber,
                summary: `Updated line items / details on ${target.orderNumber}`,
              },
              ...prev.auditLogs,
            ]
          : prev.auditLogs,
      };
    });
    notify("Order updated");
  };

  const saveEstimate = (
    input: Omit<CostEstimateRecord, "id" | "estimateNumber" | "createdAt">
  ) => {
    const seq = String(state.savedEstimates.length + 1).padStart(4, "0");
    const est: CostEstimateRecord = {
      ...input,
      id: `est-${Date.now()}`,
      estimateNumber: `EST-${new Date().getFullYear()}-${seq}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      savedEstimates: [est, ...prev.savedEstimates],
    }));
    notify(`Saved quote ${est.estimateNumber}`);
  };

  const addPrinter = (input: Omit<Printer, "id">) => {
    setState((prev) => ({
      ...prev,
      printers: [...prev.printers, { ...input, id: `prt-${Date.now()}` }],
    }));
    notify(`Printer ${input.name} added`);
  };

  const addEmployee = (input: Omit<Employee, "id" | "employeeCode">) => {
    const empCode = `EMP-${String(state.employees.length + 1).padStart(2, "0")}`;
    setState((prev) => ({
      ...prev,
      employees: [
        ...prev.employees,
        { ...input, id: `emp-${Date.now()}`, employeeCode: empCode },
      ],
    }));
    notify(`Employee ${input.name} added`);
  };

  const addInventoryItem = (input: Omit<InventoryItem, "id">) => {
    setState((prev) => ({
      ...prev,
      inventory: [{ ...input, id: `inv-${Date.now()}` }, ...prev.inventory],
    }));
    notify(`Inventory item ${input.sku} added`);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    setState(INITIAL_DEMO_STATE);
    notify("Workspace data cleared", "info");
  };

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        hydrated,
        notify,
        setActiveRole,
        addOrder,
        updateOrder,
        updateOrderStatus,
        recordOrderPayment,
        saveEstimate,
        addCustomer,
        addExpense,
        addWorkshop,
        addPrinter,
        addEmployee,
        addInventoryItem,
        adjustInventoryStock,
        updatePrinterStatus,
        toggleSalaryPaid,
        addUser,
        toggleUserActive,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}

      {/* Accessible Non-Blocking Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col gap-2 sm:max-w-sm"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-sm shadow-lg"
            >
              {toast.tone === "info" ? (
                <Info className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
              )}
              <span className="flex-1 text-xs font-medium text-[var(--ink-primary)] sm:text-sm">
                {toast.text}
              </span>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                }
                aria-label="Dismiss notification"
                className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used within DemoStoreProvider");
  }
  return ctx;
}
