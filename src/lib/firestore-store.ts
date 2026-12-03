import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirestoreDb } from "@/lib/firebase";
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
  Printer,
  Workshop,
} from "@/lib/demo-data";

export type WorkspaceCollection =
  | "meta"
  | "orders"
  | "customers"
  | "expenses"
  | "workshops"
  | "printers"
  | "inventory"
  | "employees"
  | "users"
  | "estimates"
  | "auditLogs";

export const ENTITY_COLLECTIONS: WorkspaceCollection[] = [
  "orders",
  "customers",
  "expenses",
  "workshops",
  "printers",
  "inventory",
  "employees",
  "users",
  "estimates",
  "auditLogs",
];

const ALL_COLLECTIONS: WorkspaceCollection[] = ["meta", ...ENTITY_COLLECTIONS];

const WORKSPACE_COLLECTION = "workspaces";
const WORKSPACE_ID = "veoma-labs";

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function docRef(col: WorkspaceCollection, id: string) {
  const db = getFirestoreDb();
  if (!db) return null;
  return doc(db, WORKSPACE_COLLECTION, WORKSPACE_ID, col, id);
}

function colRef(col: WorkspaceCollection) {
  const db = getFirestoreDb();
  if (!db) return null;
  return collection(db, WORKSPACE_COLLECTION, WORKSPACE_ID, col);
}

export async function saveWorkspaceDoc(
  col: WorkspaceCollection,
  id: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  const ref = docRef(col, id);
  if (!ref) return { ok: false, error: "Firestore unavailable" };
  try {
    await setDoc(ref, stripUndefined(payload), { merge: true });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save to cloud",
    };
  }
}

export async function deleteWorkspaceDoc(
  col: WorkspaceCollection,
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const ref = docRef(col, id);
  if (!ref) return { ok: false, error: "Firestore unavailable" };
  try {
    await deleteDoc(ref);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete cloud doc",
    };
  }
}

export function hasAnyWorkspaceData(state: DemoState): boolean {
  return (
    state.orders.length > 0 ||
    state.customers.length > 0 ||
    state.expenses.length > 0 ||
    state.workshops.length > 0 ||
    state.printers.length > 0 ||
    state.inventory.length > 0 ||
    state.employees.length > 0 ||
    state.users.length > 0 ||
    state.savedEstimates.length > 0 ||
    state.auditLogs.length > 0 ||
    JSON.stringify(state.settings) !==
      JSON.stringify(INITIAL_DEMO_STATE.settings)
  );
}

export async function pushStateToCloud(state: DemoState): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const ops: Array<{
    col: WorkspaceCollection;
    id: string;
    data: Record<string, unknown>;
  }> = [];

  ops.push({
    col: "meta",
    id: "settings",
    data: { data: state.settings, _updatedMs: Date.now() },
  });
  ops.push({
    col: "meta",
    id: "calculatorDraft",
    data: { data: state.calculatorDraft, _updatedMs: Date.now() },
  });
  if (state.newOrderDraft) {
    ops.push({
      col: "meta",
      id: "newOrderDraft",
      data: { data: state.newOrderDraft, _updatedMs: Date.now() },
    });
  }

  const enqueueList = <T extends { id: string }>(
    col: WorkspaceCollection,
    items: T[],
    newestFirst: boolean
  ) => {
    const base = Date.now();
    items.forEach((item, index) => {
      const orderMs = newestFirst ? base - index : base + index;
      ops.push({
        col,
        id: item.id,
        data: { ...(item as unknown as Record<string, unknown>), _sortMs: orderMs },
      });
    });
  };

  enqueueList("orders", state.orders, true);
  enqueueList("customers", state.customers, true);
  enqueueList("expenses", state.expenses, true);
  enqueueList("inventory", state.inventory, true);
  enqueueList("estimates", state.savedEstimates, true);
  enqueueList("auditLogs", state.auditLogs, true);
  enqueueList("workshops", state.workshops, false);
  enqueueList("printers", state.printers, false);
  enqueueList("employees", state.employees, false);
  enqueueList("users", state.users, false);

  for (let i = 0; i < ops.length; i += 400) {
    const chunk = ops.slice(i, i + 400);
    const batch = writeBatch(db);
    for (const op of chunk) {
      batch.set(
        doc(db, WORKSPACE_COLLECTION, WORKSPACE_ID, op.col, op.id),
        stripUndefined(op.data),
        { merge: true }
      );
    }
    await batch.commit();
  }
}

export async function clearCloudWorkspace(): Promise<void> {
  const db = getFirestoreDb();
  if (!db) return;

  const refs: Array<ReturnType<typeof doc>> = [];
  for (const colName of ALL_COLLECTIONS) {
    const snap = await getDocs(
      collection(db, WORKSPACE_COLLECTION, WORKSPACE_ID, colName)
    );
    snap.docs.forEach((d) => refs.push(d.ref));
  }

  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(db);
    refs.slice(i, i + 400).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}

export interface CloudWorkspaceCallbacks {
  onCollectionUpdate: (patch: Partial<DemoState>, fromCache: boolean) => void;
  onMetaUpdate: (patch: {
    settings?: BusinessSettings;
    calculatorDraft?: CalculatorDraft;
    newOrderDraft?: NewOrderDraft | null;
  }, fromCache: boolean) => void;
  onInitialReady: (cloudHasDocs: boolean) => void;
  onError: (message: string) => void;
}

function sortAndClean<T>(
  docs: Array<Record<string, unknown>>,
  direction: "desc" | "asc"
): T[] {
  const sorted = [...docs].sort((a, b) => {
    const aMs = typeof a._sortMs === "number" ? a._sortMs : 0;
    const bMs = typeof b._sortMs === "number" ? b._sortMs : 0;
    if (aMs !== bMs) {
      return direction === "desc" ? bMs - aMs : aMs - bMs;
    }
    const aId = String(a.id ?? "");
    const bId = String(b.id ?? "");
    return direction === "desc"
      ? bId.localeCompare(aId)
      : aId.localeCompare(bId);
  });

  return sorted.map((row) => {
    const cleaned = { ...row };
    delete cleaned._sortMs;
    return cleaned as unknown as T;
  });
}

export function subscribeToCloudWorkspace(
  callbacks: CloudWorkspaceCallbacks
): () => void {
  const db = getFirestoreDb();
  if (!db) {
    callbacks.onInitialReady(false);
    return () => {};
  }

  const unsubscribers: Unsubscribe[] = [];
  const resolved = new Set<WorkspaceCollection>();
  let cloudDocsCount = 0;
  let initialFired = false;

  const markResolved = (col: WorkspaceCollection, count: number) => {
    cloudDocsCount += count;
    if (!resolved.has(col)) {
      resolved.add(col);
      if (!initialFired && resolved.size === ALL_COLLECTIONS.length) {
        initialFired = true;
        callbacks.onInitialReady(cloudDocsCount > 0);
      }
    }
  };

  // Subscribe to meta singletons
  const metaRef = colRef("meta");
  if (metaRef) {
    unsubscribers.push(
      onSnapshot(
        metaRef,
        (snapshot) => {
          const patch: {
            settings?: BusinessSettings;
            calculatorDraft?: CalculatorDraft;
            newOrderDraft?: NewOrderDraft | null;
          } = {};
          snapshot.docs.forEach((d) => {
            const payload = d.data();
            if (d.id === "settings" && payload?.data) {
              patch.settings = {
                ...INITIAL_DEMO_STATE.settings,
                ...(payload.data as BusinessSettings),
              };
            } else if (d.id === "calculatorDraft" && payload?.data) {
              patch.calculatorDraft = {
                ...INITIAL_DEMO_STATE.calculatorDraft,
                ...(payload.data as CalculatorDraft),
              };
            } else if (d.id === "newOrderDraft") {
              patch.newOrderDraft = (payload?.data as NewOrderDraft | null) ?? null;
            }
          });
          if (Object.keys(patch).length > 0) {
            callbacks.onMetaUpdate(patch, snapshot.metadata.fromCache);
          }
          markResolved("meta", snapshot.size);
        },
        (err) => {
          callbacks.onError(err.message);
          markResolved("meta", 0);
        }
      )
    );
  }

  const listenEntity = (
    colName: WorkspaceCollection,
    stateKey: keyof DemoState,
    direction: "desc" | "asc"
  ) => {
    const ref = colRef(colName);
    if (!ref) return;
    unsubscribers.push(
      onSnapshot(
        ref,
        (snapshot) => {
          const raw = snapshot.docs.map((d) => ({
            ...(d.data() as Record<string, unknown>),
            id: d.id,
          }));
          let mapped: unknown;
          switch (colName) {
            case "orders":
              mapped = sortAndClean<Order>(raw, direction);
              break;
            case "customers":
              mapped = sortAndClean<Customer>(raw, direction);
              break;
            case "expenses":
              mapped = sortAndClean<DailyExpense>(raw, direction);
              break;
            case "workshops":
              mapped = sortAndClean<Workshop>(raw, direction);
              break;
            case "printers":
              mapped = sortAndClean<Printer>(raw, direction);
              break;
            case "inventory":
              mapped = sortAndClean<InventoryItem>(raw, direction);
              break;
            case "employees":
              mapped = sortAndClean<Employee>(raw, direction);
              break;
            case "users":
              mapped = sortAndClean<DemoUser>(raw, direction);
              break;
            case "estimates":
              mapped = sortAndClean<CostEstimateRecord>(raw, direction);
              break;
            case "auditLogs":
              mapped = sortAndClean<AuditEntry>(raw, direction);
              break;
            default:
              mapped = raw;
          }
          const shouldSkipEmptyWarmup =
            !initialFired && snapshot.empty && snapshot.metadata.fromCache;
          if (!shouldSkipEmptyWarmup && (initialFired || !snapshot.empty)) {
            callbacks.onCollectionUpdate(
              { [stateKey]: mapped } as Partial<DemoState>,
              snapshot.metadata.fromCache
            );
          }
          markResolved(colName, snapshot.size);
        },
        (err) => {
          callbacks.onError(err.message);
          markResolved(colName, 0);
        }
      )
    );
  };

  listenEntity("orders", "orders", "desc");
  listenEntity("customers", "customers", "desc");
  listenEntity("expenses", "expenses", "desc");
  listenEntity("inventory", "inventory", "desc");
  listenEntity("estimates", "savedEstimates", "desc");
  listenEntity("auditLogs", "auditLogs", "desc");
  listenEntity("workshops", "workshops", "asc");
  listenEntity("printers", "printers", "asc");
  listenEntity("employees", "employees", "asc");
  listenEntity("users", "users", "asc");

  return () => {
    unsubscribers.forEach((unsub) => unsub());
  };
}
