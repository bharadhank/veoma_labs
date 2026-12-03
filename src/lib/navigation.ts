import { AppModule } from "@/lib/rbac";

export interface NavItem {
  label: string;
  href: string;
  module: AppModule;
  icon:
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
  group: "Operations" | "Production" | "Finance & Tax" | "Administration";
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    module: "dashboard",
    icon: "dashboard",
    group: "Operations",
  },
  {
    label: "Orders",
    href: "/orders",
    module: "orders",
    icon: "orders",
    group: "Operations",
  },
  {
    label: "Cost Calculator",
    href: "/calculator",
    module: "calculator",
    icon: "calculator",
    group: "Operations",
  },
  {
    label: "Customers",
    href: "/customers",
    module: "customers",
    icon: "customers",
    group: "Operations",
  },
  {
    label: "Workshops",
    href: "/workshops",
    module: "workshops",
    icon: "workshops",
    group: "Production",
  },
  {
    label: "Printers",
    href: "/printers",
    module: "printers",
    icon: "printers",
    group: "Production",
  },
  {
    label: "Inventory",
    href: "/inventory",
    module: "inventory",
    icon: "inventory",
    group: "Production",
  },
  {
    label: "Daily Expenses",
    href: "/expenses",
    module: "expenses",
    icon: "expenses",
    group: "Finance & Tax",
  },
  {
    label: "GST Management",
    href: "/gst",
    module: "gst",
    icon: "gst",
    group: "Finance & Tax",
  },
  {
    label: "Employees & Salaries",
    href: "/employees",
    module: "employees",
    icon: "employees",
    group: "Finance & Tax",
  },
  {
    label: "Financial Reports",
    href: "/reports",
    module: "reports",
    icon: "reports",
    group: "Finance & Tax",
  },
  {
    label: "User Management",
    href: "/users",
    module: "users",
    icon: "users",
    group: "Administration",
  },
  {
    label: "Audit Logs",
    href: "/audit-logs",
    module: "auditLogs",
    icon: "auditLogs",
    group: "Administration",
  },
  {
    label: "Settings",
    href: "/settings",
    module: "settings",
    icon: "settings",
    group: "Administration",
  },
];

export const NAV_GROUPS: Array<NavItem["group"]> = [
  "Operations",
  "Production",
  "Finance & Tax",
  "Administration",
];
