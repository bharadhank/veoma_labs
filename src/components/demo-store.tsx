"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import {
  AuditEntry,
  BusinessSettings,
  CalculatorDraft,
  CostEstimateRecord,
  Customer,
  DailyExpense,
  DemoState,
  DemoUser,
  Employee,
  INITIAL_DEMO_STATE,
  InventoryItem,
  NewOrderDraft,
  Order,
  OrderPayment,
  OrderStatus,
  Printer,
  PrinterStatus,
  Workshop,
} from "@/lib/demo-data";
import { UserRole } from "@/lib/rbac";
import {
  clearCloudWorkspace,
  deleteWorkspaceDoc,
  hasAnyWorkspaceData,
  pushStateToCloud,
  saveWorkspaceDoc,
  subscribeToCloudWorkspace,
} from "@/lib/firestore-store";

export const STORAGE_KEY = "veoma-labs-ui-v2";
const LEGACY_STORAGE_KEY = "veoma-labs-ui-demo-v1";

export type SyncStatus =
  | "connecting"
  | "synced"
  | "saving"
  | "offline"
  | "error";

interface ToastMessage {
  id: string;
  text: string;
  tone?: "success" | "info";
}

interface DemoStoreContextValue {
  state: DemoState;
  hydrated: boolean;
  syncStatus: SyncStatus;
  notify: (text: string, tone?: "success" | "info") => void;
  setActiveRole: (role: UserRole, userName?: string, email?: string) => void;
  addOrder: (order: Omit<Order, "id" | "orderNumber" | "invoiceNumber">) => Order;
  updateOrder: (
    orderId: string,
    patch: Partial<Omit<Order, "id" | "orderNumber" | "invoiceNumber">>
  ) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  recordOrderPayment: (orderId: string, payment: Omit<OrderPayment, "id">) => void;
  saveEstimate: (
    est: Omit<CostEstimateRecord, "id" | "estimateNumber" | "createdAt">
  ) => void;
  saveCalculatorDraft: (draft: CalculatorDraft) => void;
  saveNewOrderDraft: (draft: NewOrderDraft | null) => void;
  addCustomer: (customer: Omit<Customer, "id" | "code">) => Customer;
  updateCustomer: (
    customerId: string,
    patch: Partial<Omit<Customer, "id" | "code">>
  ) => void;
  addExpense: (expense: Omit<DailyExpense, "id" | "expenseNumber">) => void;
  addWorkshop: (workshop: Omit<Workshop, "id">) => void;
  updateWorkshop: (workshopId: string, patch: Partial<Omit<Workshop, "id">>) => void;
  addPrinter: (printer: Omit<Printer, "id">) => void;
  updatePrinter: (printerId: string, patch: Partial<Omit<Printer, "id">>) => void;
  addEmployee: (employee: Omit<Employee, "id" | "employeeCode">) => void;
  updateEmployee: (
    employeeId: string,
    patch: Partial<Omit<Employee, "id" | "employeeCode">>
  ) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id">) => void;
  updateInventoryItem: (
    itemId: string,
    patch: Partial<Omit<InventoryItem, "id">>
  ) => void;
  adjustInventoryStock: (itemId: string, delta: number, reason: string) => void;
  updatePrinterStatus: (printerId: string, status: PrinterStatus) => void;
  toggleSalaryPaid: (employeeId: string) => void;
  addUser: (user: Omit<DemoUser, "id" | "lastLoginAt">) => void;
  toggleUserActive: (userId: string) => void;
  updateSettings: (settings: BusinessSettings) => void;
  resetDemoData: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_DEMO_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("connecting");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const stateRef = useRef<DemoState>(INITIAL_DEMO_STATE);
  const pendingWritesRef = useRef(0);
  const isClearingRef = useRef(false);
  const migratedLocalRef = useRef(false);
  const calcTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orderDraftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCalcDraftRef = useRef<CalculatorDraft | null>(null);
  const pendingOrderDraftRef = useRef<{ value: NewOrderDraft | null } | null>(null);
  const lastCalcEditMsRef = useRef(0);
  const lastOrderDraftEditMsRef = useRef(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const notify = useCallback(
    (text: string, tone: "success" | "info" = "success") => {
      const id = uid("toast");
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const persistWrite = useCallback(
    (op: () => Promise<{ ok: boolean; error?: string }>) => {
      pendingWritesRef.current += 1;
      setSyncStatus("saving");
      void op().then((res) => {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
        const online = typeof navigator === "undefined" || navigator.onLine;
        if (!res.ok) {
          setSyncStatus(online ? "error" : "offline");
          notify(
            online
              ? `Cloud sync error (${res.error ?? "retry needed"}) — kept locally`
              : "Offline — saved locally and queued for sync",
            "info"
          );
        } else if (pendingWritesRef.current === 0) {
          setSyncStatus(online ? "synced" : "offline");
        }
      });
    },
    [notify]
  );

  // Step 1: Hydrate local cache immediately & attach real-time Cloud Firestore sync
  useEffect(() => {
    let localInitial: DemoState = INITIAL_DEMO_STATE;
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DemoState>;
        if (parsed && typeof parsed === "object") {
          localInitial = {
            ...INITIAL_DEMO_STATE,
            ...parsed,
            settings: {
              ...INITIAL_DEMO_STATE.settings,
              ...(parsed.settings ?? {}),
            },
            calculatorDraft: {
              ...INITIAL_DEMO_STATE.calculatorDraft,
              ...(parsed.calculatorDraft ?? {}),
            },
            newOrderDraft: parsed.newOrderDraft ?? null,
            savedEstimates: parsed.savedEstimates ?? [],
          };
          stateRef.current = localInitial;
          setState(localInitial);
        }
      }
    } catch {
      // Fall back cleanly to empty initial state
    } finally {
      setHydrated(true);
    }

    const handleOnline = () => {
      setSyncStatus((prev) => (prev === "offline" ? "synced" : prev));
    };
    const handleOffline = () => {
      setSyncStatus("offline");
    };
    if (typeof window !== "undefined") {
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
    }

    const unsubscribe = subscribeToCloudWorkspace({
      onCollectionUpdate: (patch, fromCache) => {
        if (isClearingRef.current) return;
        setState((prev) => ({
          ...prev,
          ...patch,
        }));
        if (pendingWritesRef.current === 0) {
          setSyncStatus(
            fromCache && typeof navigator !== "undefined" && !navigator.onLine
              ? "offline"
              : "synced"
          );
        }
      },
      onMetaUpdate: (patch, fromCache) => {
        if (isClearingRef.current) return;
        const now = Date.now();
        const ignoreCalc =
          pendingCalcDraftRef.current !== null ||
          now - lastCalcEditMsRef.current < 2500;
        const ignoreOrderDraft =
          pendingOrderDraftRef.current !== null ||
          now - lastOrderDraftEditMsRef.current < 2500;
        setState((prev) => ({
          ...prev,
          ...(patch.settings ? { settings: patch.settings } : {}),
          ...(patch.calculatorDraft && !ignoreCalc
            ? { calculatorDraft: patch.calculatorDraft }
            : {}),
          ...(patch.newOrderDraft !== undefined && !ignoreOrderDraft
            ? { newOrderDraft: patch.newOrderDraft }
            : {}),
        }));
        if (pendingWritesRef.current === 0) {
          setSyncStatus(
            fromCache && typeof navigator !== "undefined" && !navigator.onLine
              ? "offline"
              : "synced"
          );
        }
      },
      onInitialReady: (cloudHasDocs) => {
        if (
          !cloudHasDocs &&
          !migratedLocalRef.current &&
          !isClearingRef.current &&
          hasAnyWorkspaceData(localInitial)
        ) {
          migratedLocalRef.current = true;
          persistWrite(async () => {
            await pushStateToCloud(localInitial);
            return { ok: true };
          });
        } else if (pendingWritesRef.current === 0) {
          setSyncStatus(
            typeof navigator !== "undefined" && !navigator.onLine
              ? "offline"
              : "synced"
          );
        }
      },
      onError: () => {
        setSyncStatus(
          typeof navigator !== "undefined" && !navigator.onLine
            ? "offline"
            : "error"
        );
      },
    });

    const flushPendingDrafts = () => {
      if (calcTimerRef.current) {
        clearTimeout(calcTimerRef.current);
        calcTimerRef.current = null;
      }
      if (pendingCalcDraftRef.current) {
        const draftToSave = pendingCalcDraftRef.current;
        pendingCalcDraftRef.current = null;
        void saveWorkspaceDoc("meta", "calculatorDraft", {
          data: draftToSave,
          _updatedMs: Date.now(),
        });
      }
      if (orderDraftTimerRef.current) {
        clearTimeout(orderDraftTimerRef.current);
        orderDraftTimerRef.current = null;
      }
      if (pendingOrderDraftRef.current) {
        const draftToSave = pendingOrderDraftRef.current.value;
        pendingOrderDraftRef.current = null;
        void (draftToSave
          ? saveWorkspaceDoc("meta", "newOrderDraft", {
              data: draftToSave,
              _updatedMs: Date.now(),
            })
          : deleteWorkspaceDoc("meta", "newOrderDraft"));
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", flushPendingDrafts);
    }

    return () => {
      flushPendingDrafts();
      unsubscribe();
      if (typeof window !== "undefined") {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
        window.removeEventListener("pagehide", flushPendingDrafts);
      }
    };
  }, [persistWrite]);

  // Step 2: Mirror workspace state into localStorage cache
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors if images overflow localStorage; Cloud Firestore still persists them
    }
  }, [state, hydrated]);

  const nowStamp = () =>
    new Date().toISOString().replace("T", " ").slice(0, 19);

  const appendAudit = (
    entry: Omit<AuditEntry, "id" | "timestamp" | "actorName" | "actorRole">,
    overrideRole?: UserRole,
    overrideName?: string
  ): AuditEntry => ({
    ...entry,
    id: uid("aud"),
    timestamp: nowStamp(),
    actorName: overrideName ?? stateRef.current.activeUserName,
    actorRole: overrideRole ?? stateRef.current.activeRole,
  });

  const setActiveRole = (role: UserRole, userName?: string, email?: string) => {
    const resolvedName = userName ?? stateRef.current.activeUserName;
    const aud = appendAudit(
      {
        action: "LOGIN",
        entityType: "Session",
        entityId: role,
        summary: `Active role switched to ${role}`,
      },
      role,
      resolvedName
    );
    setState((prev) => ({
      ...prev,
      activeRole: role,
      activeUserName: resolvedName,
      activeEmail: email ?? prev.activeEmail,
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(() =>
      saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: Date.now() })
    );
  };

  const addOrder = (
    input: Omit<Order, "id" | "orderNumber" | "invoiceNumber">
  ): Order => {
    const current = stateRef.current;
    const seq = String(current.orders.length + 1).padStart(4, "0");
    const newOrder: Order = {
      ...input,
      id: uid("ord"),
      orderNumber: `VL-${new Date().getFullYear()}-${seq}`,
      invoiceNumber: `INV-${current.settings.invoicePrefix || "VL"}-${seq}`,
    };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "Order",
      entityId: newOrder.orderNumber,
      summary: `Created order ${newOrder.orderNumber} (${newOrder.items.length} line items)`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      newOrderDraft: null,
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("orders", newOrder.id, {
        ...newOrder,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      await deleteWorkspaceDoc("meta", "newOrderDraft");
      return r1;
    });
    notify(`Order ${newOrder.orderNumber} created`);
    return newOrder;
  };

  const updateOrder = (
    orderId: string,
    patch: Partial<Omit<Order, "id" | "orderNumber" | "invoiceNumber">>
  ) => {
    const target = stateRef.current.orders.find((o) => o.id === orderId);
    if (!target) return;
    const updatedOrder: Order = { ...target, ...patch };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "Order",
      entityId: target.orderNumber,
      summary: `Updated line items / details on ${target.orderNumber}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("orders", orderId, {
        ...updatedOrder,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify("Order updated");
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const target = stateRef.current.orders.find((o) => o.id === orderId);
    if (!target) return;
    const updatedOrder: Order = { ...target, status };
    const aud = appendAudit({
      action: "STATUS_CHANGE",
      entityType: "Order",
      entityId: target.orderNumber,
      summary: `Changed ${target.orderNumber} status from ${target.status} to ${status}`,
      beforeData: { status: target.status },
      afterData: { status },
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("orders", orderId, {
        ...updatedOrder,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Order status updated to ${status.replaceAll("_", " ")}`);
  };

  const recordOrderPayment = (
    orderId: string,
    payment: Omit<OrderPayment, "id">
  ) => {
    const target = stateRef.current.orders.find((o) => o.id === orderId);
    if (!target) return;
    const newPay: OrderPayment = { ...payment, id: uid("pay") };
    const updatedOrder: Order = {
      ...target,
      payments: [...target.payments, newPay],
    };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "OrderPayment",
      entityId: target.orderNumber,
      summary: `Recorded ₹${payment.amount.toFixed(2)} via ${payment.method} on ${target.orderNumber}`,
      afterData: payment as unknown as Record<string, unknown>,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("orders", orderId, {
        ...updatedOrder,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify("Payment recorded in order ledger");
  };

  const saveEstimate = (
    input: Omit<CostEstimateRecord, "id" | "estimateNumber" | "createdAt">
  ) => {
    const seq = String(stateRef.current.savedEstimates.length + 1).padStart(
      4,
      "0"
    );
    const est: CostEstimateRecord = {
      ...input,
      id: uid("est"),
      estimateNumber: `EST-${new Date().getFullYear()}-${seq}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      savedEstimates: [est, ...prev.savedEstimates],
    }));
    persistWrite(() =>
      saveWorkspaceDoc("estimates", est.id, { ...est, _sortMs: ts })
    );
    notify(`Saved quote ${est.estimateNumber}`);
  };

  const saveCalculatorDraft = useCallback(
    (draft: CalculatorDraft) => {
      lastCalcEditMsRef.current = Date.now();
      pendingCalcDraftRef.current = draft;
      setState((prev) => ({
        ...prev,
        calculatorDraft: draft,
      }));
      if (calcTimerRef.current) clearTimeout(calcTimerRef.current);
      calcTimerRef.current = setTimeout(() => {
        calcTimerRef.current = null;
        const toSave = pendingCalcDraftRef.current ?? draft;
        pendingCalcDraftRef.current = null;
        persistWrite(() =>
          saveWorkspaceDoc("meta", "calculatorDraft", {
            data: toSave,
            _updatedMs: Date.now(),
          })
        );
      }, 300);
    },
    [persistWrite]
  );

  const saveNewOrderDraft = useCallback(
    (draft: NewOrderDraft | null) => {
      lastOrderDraftEditMsRef.current = Date.now();
      pendingOrderDraftRef.current = { value: draft };
      setState((prev) => ({
        ...prev,
        newOrderDraft: draft,
      }));
      if (orderDraftTimerRef.current) clearTimeout(orderDraftTimerRef.current);
      orderDraftTimerRef.current = setTimeout(() => {
        orderDraftTimerRef.current = null;
        const toSave = pendingOrderDraftRef.current
          ? pendingOrderDraftRef.current.value
          : draft;
        pendingOrderDraftRef.current = null;
        persistWrite(() =>
          toSave
            ? saveWorkspaceDoc("meta", "newOrderDraft", {
                data: toSave,
                _updatedMs: Date.now(),
              })
            : deleteWorkspaceDoc("meta", "newOrderDraft")
        );
      }, 300);
    },
    [persistWrite]
  );

  const addCustomer = (input: Omit<Customer, "id" | "code">): Customer => {
    const newCust: Customer = {
      ...input,
      id: uid("cust"),
      code: `CUST-${String(stateRef.current.customers.length + 1).padStart(3, "0")}`,
    };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "Customer",
      entityId: newCust.code,
      summary: `Added customer ${newCust.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("customers", newCust.id, {
        ...newCust,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Customer ${newCust.name} added`);
    return newCust;
  };

  const updateCustomer = (
    customerId: string,
    patch: Partial<Omit<Customer, "id" | "code">>
  ) => {
    const target = stateRef.current.customers.find((c) => c.id === customerId);
    if (!target) return;
    const updated: Customer = { ...target, ...patch };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "Customer",
      entityId: target.code,
      summary: `Updated customer ${updated.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? updated : c)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("customers", customerId, { ...updated });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Customer ${updated.name} updated`);
  };

  const addExpense = (input: Omit<DailyExpense, "id" | "expenseNumber">) => {
    const seq = String(stateRef.current.expenses.length + 1).padStart(4, "0");
    const num = `EXP-${new Date().getFullYear()}-${seq}`;
    const newExpense: DailyExpense = {
      ...input,
      id: uid("exp"),
      expenseNumber: num,
    };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "DailyExpense",
      entityId: num,
      summary: `Logged expense ${num}: ${input.title} (₹${input.totalAmount.toFixed(2)})`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("expenses", newExpense.id, {
        ...newExpense,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Expense ${num} recorded`);
  };

  const addWorkshop = (input: Omit<Workshop, "id">) => {
    const newWs: Workshop = { ...input, id: uid("ws") };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "Workshop",
      entityId: newWs.code,
      summary: `Added workshop ${newWs.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      workshops: [...prev.workshops, newWs],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("workshops", newWs.id, {
        ...newWs,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Workshop ${input.name} added`);
  };

  const updateWorkshop = (
    workshopId: string,
    patch: Partial<Omit<Workshop, "id">>
  ) => {
    const target = stateRef.current.workshops.find((w) => w.id === workshopId);
    if (!target) return;
    const updated: Workshop = { ...target, ...patch };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "Workshop",
      entityId: updated.code,
      summary: `Updated workshop ${updated.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      workshops: prev.workshops.map((w) => (w.id === workshopId ? updated : w)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("workshops", workshopId, { ...updated });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Workshop ${updated.name} updated`);
  };

  const addPrinter = (input: Omit<Printer, "id">) => {
    const newPrinter: Printer = { ...input, id: uid("prt") };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "Printer",
      entityId: newPrinter.code,
      summary: `Added printer ${newPrinter.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      printers: [...prev.printers, newPrinter],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("printers", newPrinter.id, {
        ...newPrinter,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Printer ${input.name} added`);
  };

  const updatePrinter = (
    printerId: string,
    patch: Partial<Omit<Printer, "id">>
  ) => {
    const target = stateRef.current.printers.find((p) => p.id === printerId);
    if (!target) return;
    const updated: Printer = { ...target, ...patch };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "Printer",
      entityId: updated.code,
      summary: `Updated printer ${updated.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      printers: prev.printers.map((p) => (p.id === printerId ? updated : p)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("printers", printerId, { ...updated });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Printer ${updated.name} updated`);
  };

  const updatePrinterStatus = (printerId: string, status: PrinterStatus) => {
    const target = stateRef.current.printers.find((p) => p.id === printerId);
    if (!target) return;
    const updated: Printer = { ...target, status };
    setState((prev) => ({
      ...prev,
      printers: prev.printers.map((p) => (p.id === printerId ? updated : p)),
    }));
    persistWrite(() =>
      saveWorkspaceDoc("printers", printerId, { ...updated })
    );
    notify(`Printer status set to ${status}`);
  };

  const addEmployee = (input: Omit<Employee, "id" | "employeeCode">) => {
    const empCode = `EMP-${String(stateRef.current.employees.length + 1).padStart(2, "0")}`;
    const newEmp: Employee = {
      ...input,
      id: uid("emp"),
      employeeCode: empCode,
    };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "Employee",
      entityId: empCode,
      summary: `Added employee ${newEmp.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      employees: [...prev.employees, newEmp],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("employees", newEmp.id, {
        ...newEmp,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Employee ${input.name} added`);
  };

  const updateEmployee = (
    employeeId: string,
    patch: Partial<Omit<Employee, "id" | "employeeCode">>
  ) => {
    const target = stateRef.current.employees.find((e) => e.id === employeeId);
    if (!target) return;
    const updated: Employee = { ...target, ...patch };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "Employee",
      entityId: target.employeeCode,
      summary: `Updated payroll / profile for ${updated.name}`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === employeeId ? updated : e
      ),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("employees", employeeId, { ...updated });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Employee ${updated.name} updated`);
  };

  const toggleSalaryPaid = (employeeId: string) => {
    const target = stateRef.current.employees.find((e) => e.id === employeeId);
    if (!target) return;
    const updated: Employee = {
      ...target,
      salaryPaidForMonth: !target.salaryPaidForMonth,
    };
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === employeeId ? updated : e
      ),
    }));
    persistWrite(() =>
      saveWorkspaceDoc("employees", employeeId, { ...updated })
    );
    notify("Salary payout status updated");
  };

  const addInventoryItem = (input: Omit<InventoryItem, "id">) => {
    const newItem: InventoryItem = { ...input, id: uid("inv") };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "InventoryItem",
      entityId: newItem.sku,
      summary: `Added SKU ${newItem.sku} (${newItem.name})`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      inventory: [newItem, ...prev.inventory],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("inventory", newItem.id, {
        ...newItem,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Inventory item ${input.sku} added`);
  };

  const updateInventoryItem = (
    itemId: string,
    patch: Partial<Omit<InventoryItem, "id">>
  ) => {
    const target = stateRef.current.inventory.find((i) => i.id === itemId);
    if (!target) return;
    const updated: InventoryItem = { ...target, ...patch };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "InventoryItem",
      entityId: updated.sku,
      summary: `Updated SKU ${updated.sku} details`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === itemId ? updated : i)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("inventory", itemId, { ...updated });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`Inventory item ${updated.sku} updated`);
  };

  const adjustInventoryStock = (
    itemId: string,
    delta: number,
    reason: string
  ) => {
    const target = stateRef.current.inventory.find((i) => i.id === itemId);
    if (!target) return;
    const updated: InventoryItem = {
      ...target,
      currentStock: Math.max(0, target.currentStock + delta),
    };
    const aud = appendAudit({
      action: "UPDATE",
      entityType: "InventoryItem",
      entityId: target.sku,
      summary: `${delta >= 0 ? "+" : ""}${delta} ${target.unit} on ${target.sku} (${reason})`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === itemId ? updated : i)),
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("inventory", itemId, { ...updated });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify("Inventory stock updated");
  };

  const addUser = (input: Omit<DemoUser, "id" | "lastLoginAt">) => {
    const newUser: DemoUser = {
      ...input,
      id: uid("usr"),
      lastLoginAt: "Invited (pending)",
    };
    const aud = appendAudit({
      action: "CREATE",
      entityType: "User",
      entityId: newUser.email,
      summary: `Added team user ${newUser.name} (${newUser.role})`,
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("users", newUser.id, {
        ...newUser,
        _sortMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify(`User ${input.name} added`);
  };

  const toggleUserActive = (userId: string) => {
    const target = stateRef.current.users.find((u) => u.id === userId);
    if (!target) return;
    const updated: DemoUser = { ...target, isActive: !target.isActive };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? updated : u)),
    }));
    persistWrite(() => saveWorkspaceDoc("users", userId, { ...updated }));
    notify("User access updated");
  };

  const updateSettings = (settings: BusinessSettings) => {
    const aud = appendAudit({
      action: "SETTINGS_UPDATE",
      entityType: "BusinessSetting",
      entityId: "default",
      summary: "Updated Veoma Labs business & costing settings",
    });
    const ts = Date.now();
    setState((prev) => ({
      ...prev,
      settings,
      auditLogs: [aud, ...prev.auditLogs],
    }));
    persistWrite(async () => {
      const r1 = await saveWorkspaceDoc("meta", "settings", {
        data: settings,
        _updatedMs: ts,
      });
      await saveWorkspaceDoc("auditLogs", aud.id, { ...aud, _sortMs: ts });
      return r1;
    });
    notify("Settings saved");
  };

  const resetDemoData = () => {
    isClearingRef.current = true;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    setState(INITIAL_DEMO_STATE);
    persistWrite(async () => {
      await clearCloudWorkspace();
      isClearingRef.current = false;
      return { ok: true };
    });
    notify("Workspace data cleared", "info");
  };

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        hydrated,
        syncStatus,
        notify,
        setActiveRole,
        addOrder,
        updateOrder,
        updateOrderStatus,
        recordOrderPayment,
        saveEstimate,
        saveCalculatorDraft,
        saveNewOrderDraft,
        addCustomer,
        updateCustomer,
        addExpense,
        addWorkshop,
        updateWorkshop,
        addPrinter,
        updatePrinter,
        addEmployee,
        updateEmployee,
        addInventoryItem,
        updateInventoryItem,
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
