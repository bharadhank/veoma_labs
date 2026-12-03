export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "OPERATOR"
  | "ACCOUNTANT"
  | "VIEWER";

export type AppModule =
  | "dashboard"
  | "orders"
  | "calculator"
  | "customers"
  | "expenses"
  | "workshops"
  | "inventory"
  | "printers"
  | "gst"
  | "employees"
  | "reports"
  | "users"
  | "auditLogs"
  | "settings";

export type ModuleAction = "view" | "create" | "edit" | "delete" | "export";

type PermissionMap = Record<AppModule, ModuleAction[]>;

const ALL_ACTIONS: ModuleAction[] = ["view", "create", "edit", "delete", "export"];
const READ_ONLY: ModuleAction[] = ["view"];
const READ_EXPORT: ModuleAction[] = ["view", "export"];

export const ROLE_PERMISSIONS: Record<UserRole, PermissionMap> = {
  ADMIN: {
    dashboard: ALL_ACTIONS,
    orders: ALL_ACTIONS,
    calculator: ALL_ACTIONS,
    customers: ALL_ACTIONS,
    expenses: ALL_ACTIONS,
    workshops: ALL_ACTIONS,
    inventory: ALL_ACTIONS,
    printers: ALL_ACTIONS,
    gst: ALL_ACTIONS,
    employees: ALL_ACTIONS,
    reports: ALL_ACTIONS,
    users: ALL_ACTIONS,
    auditLogs: READ_EXPORT,
    settings: ["view", "edit"],
  },
  MANAGER: {
    dashboard: READ_EXPORT,
    orders: ALL_ACTIONS,
    calculator: ALL_ACTIONS,
    customers: ["view", "create", "edit", "export"],
    expenses: ["view", "create", "edit", "export"],
    workshops: ["view", "create", "edit"],
    inventory: ["view", "create", "edit", "export"],
    printers: ["view", "create", "edit"],
    gst: READ_EXPORT,
    employees: ["view", "create", "edit"],
    reports: READ_EXPORT,
    users: READ_ONLY,
    auditLogs: READ_ONLY,
    settings: READ_ONLY,
  },
  OPERATOR: {
    dashboard: READ_ONLY,
    orders: ["view", "create", "edit"],
    calculator: ["view", "create"],
    customers: ["view", "create"],
    expenses: ["view", "create"],
    workshops: READ_ONLY,
    inventory: ["view", "create", "edit"],
    printers: ["view", "edit"],
    gst: [],
    employees: [],
    reports: [],
    users: [],
    auditLogs: [],
    settings: [],
  },
  ACCOUNTANT: {
    dashboard: READ_EXPORT,
    orders: READ_EXPORT,
    calculator: READ_ONLY,
    customers: READ_EXPORT,
    expenses: ALL_ACTIONS,
    workshops: READ_ONLY,
    inventory: READ_EXPORT,
    printers: READ_ONLY,
    gst: ALL_ACTIONS,
    employees: ["view", "create", "edit", "export"],
    reports: READ_EXPORT,
    users: [],
    auditLogs: READ_ONLY,
    settings: READ_ONLY,
  },
  VIEWER: {
    dashboard: READ_ONLY,
    orders: READ_ONLY,
    calculator: READ_ONLY,
    customers: READ_ONLY,
    expenses: READ_ONLY,
    workshops: READ_ONLY,
    inventory: READ_ONLY,
    printers: READ_ONLY,
    gst: READ_ONLY,
    employees: [],
    reports: READ_ONLY,
    users: [],
    auditLogs: [],
    settings: [],
  },
};

export function hasPermission(
  role: UserRole | undefined | null,
  module: AppModule,
  action: ModuleAction = "view"
): boolean {
  if (!role) return false;
  const allowed = ROLE_PERMISSIONS[role]?.[module] ?? [];
  return allowed.includes(action);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrator",
  MANAGER: "Operations Manager",
  OPERATOR: "Print Operator",
  ACCOUNTANT: "Accountant",
  VIEWER: "Read-Only Viewer",
};
