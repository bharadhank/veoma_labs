"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  Building2,
  Calculator,
  ChevronsUpDown,
  ClipboardList,
  Cloud,
  CloudOff,
  Cpu,
  FileSpreadsheet,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ReceiptIndianRupee,
  Settings,
  ShieldCheck,
  Sun,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { NAV_GROUPS, NAV_ITEMS, NavItem } from "@/lib/navigation";
import { hasPermission, ROLE_LABELS, UserRole } from "@/lib/rbac";
import { useTheme } from "@/components/theme-provider";
import { useDemoStore } from "@/components/demo-store";
import { AppShellSkeleton } from "@/components/skeletons/primitives";
import { ModuleSkeletonRouter } from "@/components/skeletons/page-skeletons";
import { BTN_PRIMARY, EmptyState } from "@/components/ui";

const ICON_MAP: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  orders: ClipboardList,
  calculator: Calculator,
  customers: Users,
  expenses: Wallet,
  workshops: Building2,
  inventory: Boxes,
  printers: Cpu,
  gst: ReceiptIndianRupee,
  employees: UserCog,
  reports: BarChart3,
  users: ShieldCheck,
  auditLogs: FileSpreadsheet,
  settings: Settings,
};

const ALL_ROLES: UserRole[] = ["ADMIN", "MANAGER", "OPERATOR", "ACCOUNTANT", "VIEWER"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { state, hydrated, syncStatus, setActiveRole } = useDemoStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [skeletonTargetPath, setSkeletonTargetPath] = useState(pathname);
  const [previewSkeleton, setPreviewSkeleton] = useState(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPathRef = useRef(pathname);

  const visibleItems = NAV_ITEMS.filter((item) =>
    hasPermission(state.activeRole, item.module, "view")
  );

  const triggerRouteSkeleton = (targetHref: string) => {
    setSkeletonTargetPath(targetHref);
    setIsNavigating(true);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      setIsNavigating(false);
    }, 380);
  };

  useEffect(() => {
    setMobileDrawerOpen(false);
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      triggerRouteSkeleton(pathname);
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileDrawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const currentNav = NAV_ITEMS.find((item) =>
    item.href === "/"
      ? cleanPath === "/"
      : cleanPath === item.href || cleanPath.startsWith(`${item.href}/`)
  );
  const hasRouteAccess =
    !currentNav || hasPermission(state.activeRole, currentNav.module, "view");

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = () => {
    router.push("/login");
  };

  const initials = state.activeUserName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "VL";

  const renderNavLinks = (compact: boolean, mobile = false) =>
    NAV_GROUPS.map((group) => {
      const items = visibleItems.filter((item) => item.group === group);
      if (items.length === 0) return null;

      return (
        <div key={group} className={mobile ? "mb-4" : "mb-3"}>
          {!compact && (
            <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              {group}
            </div>
          )}
          <div className="space-y-0.5">
            {items.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (!active) triggerRouteSkeleton(item.href);
                    setMobileDrawerOpen(false);
                  }}
                  title={compact ? item.label : undefined}
                  className={`group flex items-center gap-2.5 rounded-lg border transition-colors ${
                    mobile
                      ? "min-h-11 px-3 text-sm"
                      : compact
                        ? "h-10 justify-center px-2"
                        : "h-9 px-2.5 text-[13px]"
                  } ${
                    active
                      ? "border-[var(--accent)]/25 bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]"
                      : "border-transparent font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-panel)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? "text-[var(--accent-text)]"
                        : "text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]"
                    }`}
                  />
                  {!compact && <span className="truncate flex-1">{item.label}</span>}
                  {!compact && active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      );
    });

  if (!hydrated) {
    return (
      <AppShellSkeleton>
        <ModuleSkeletonRouter pathname={pathname} />
      </AppShellSkeleton>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      {/* Desktop Collapsible Sidebar (1024px+) */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-card)] transition-[width] duration-200 ${
          sidebarCollapsed ? "lg:w-[68px]" : "lg:w-[244px]"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-3">
          <Link
            href="/"
            className={`flex items-center gap-2.5 overflow-hidden ${
              sidebarCollapsed ? "justify-center w-full" : ""
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold tracking-tight text-white dark:bg-slate-100 dark:text-slate-900">
              VL
            </span>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-[13px] font-bold tracking-tight text-[var(--ink-primary)]">
                  Veoma Labs
                </div>
                <div className="truncate text-[11px] text-[var(--ink-muted)]">
                  Operations ERP
                </div>
              </div>
            )}
          </Link>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-panel)] hover:text-[var(--ink-primary)]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-[var(--border-subtle)] py-1.5">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-panel)] hover:text-[var(--ink-primary)]"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav
          aria-label="Main navigation"
          className="sidebar-scroll flex-1 overflow-y-auto px-2.5 py-3"
        >
          {renderNavLinks(sidebarCollapsed, false)}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-2.5">
          {!sidebarCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-text)]">
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    {state.activeUserName}
                  </div>
                  <div className="truncate text-[11px] text-[var(--ink-muted)]">
                    {ROLE_LABELS[state.activeRole]}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out / Login screen"
                  aria-label="Sign out / Login screen"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
              <div className="relative">
                <select
                  aria-label="Preview RBAC Role"
                  value={state.activeRole}
                  onChange={(e) => setActiveRole(e.target.value as UserRole)}
                  className="h-8 w-full appearance-none rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] pl-2.5 pr-7 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {ALL_ROLES.map((role) => (
                    <option key={role} value={role}>
                      Role: {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out / Login screen"
              aria-label="Sign out / Login screen"
              className="flex h-10 w-full items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile & Tablet Navigation Drawer (< 1024px) */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-[85vw] max-w-[300px] flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                  VL
                </span>
                <div>
                  <div className="text-sm font-bold tracking-tight">Veoma Labs</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    Operations ERP
                  </div>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-panel)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-3.5">
              {renderNavLinks(false, true)}
            </nav>

            <div className="border-t border-[var(--border-subtle)] p-3">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 px-1">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-text)]">
                    {initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">
                      {state.activeUserName}
                    </div>
                    <div className="truncate text-xs text-[var(--ink-muted)]">
                      {ROLE_LABELS[state.activeRole]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Login</span>
                  </button>
                </div>
                <div className="relative">
                  <select
                    aria-label="Preview RBAC Role"
                    value={state.activeRole}
                    onChange={(e) => setActiveRole(e.target.value as UserRole)}
                    className="min-h-10 w-full appearance-none rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] pl-3 pr-8 text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    {ALL_ROLES.map((role) => (
                      <option key={role} value={role}>
                        Role: {ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                  <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/95 px-3 sm:px-5 lg:px-6 backdrop-blur-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <span className="block truncate text-sm font-semibold sm:text-base">
                {visibleItems.find((item) => isActive(item.href))?.label ??
                  "Veoma Labs"}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              title={
                syncStatus === "synced"
                  ? "All entered data is saved to Cloud Firestore"
                  : syncStatus === "saving"
                    ? "Saving changes to Cloud Firestore..."
                    : syncStatus === "offline"
                      ? "Offline — changes saved locally and queued for cloud sync"
                      : syncStatus === "error"
                        ? "Cloud sync issue — saved locally"
                        : "Connecting to Cloud Firestore..."
              }
              className={`hidden sm:inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium ${
                syncStatus === "error"
                  ? "border-[var(--danger)]/30 bg-[var(--danger-soft)] text-[var(--danger)]"
                  : syncStatus === "offline"
                    ? "border-[var(--warning)]/30 bg-[var(--warning-soft)] text-[var(--warning)]"
                    : "border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)]"
              }`}
            >
              {syncStatus === "saving" || syncStatus === "connecting" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-text)]" />
              ) : syncStatus === "offline" || syncStatus === "error" ? (
                <CloudOff className="h-3.5 w-3.5" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-[var(--success)]" />
              )}
              <span className="hidden md:inline">
                {syncStatus === "saving"
                  ? "Saving..."
                  : syncStatus === "connecting"
                    ? "Syncing..."
                    : syncStatus === "offline"
                      ? "Saved Locally"
                      : syncStatus === "error"
                        ? "Local Fallback"
                        : "Cloud Saved"}
              </span>
            </span>

            {hasPermission(state.activeRole, "orders", "create") && (
              <Link
                href="/orders/new"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 sm:px-3.5 text-sm font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-colors"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">New Order</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setPreviewSkeleton((prev) => !prev)}
              aria-pressed={previewSkeleton}
              aria-label="Toggle skeleton loading preview"
              title={
                previewSkeleton
                  ? "Exit Skeleton Preview"
                  : "Preview Page Skeleton"
              }
              className={`flex h-11 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                previewSkeleton
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span className="hidden md:inline">
                {previewSkeleton ? "Exit Skeleton" : "Skeleton"}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
          <div className="mx-auto w-full max-w-[1440px]">
            {previewSkeleton || isNavigating ? (
              <ModuleSkeletonRouter
                pathname={previewSkeleton ? pathname : skeletonTargetPath}
              />
            ) : !hasRouteAccess ? (
              <EmptyState
                title={`Access restricted (${currentNav?.label ?? "Module"})`}
                description={`This module is not available for the ${ROLE_LABELS[state.activeRole]} role. Switch to an authorized role or return to the Dashboard.`}
                action={
                  <Link href="/" className={BTN_PRIMARY}>
                    Back to Dashboard
                  </Link>
                }
              />
            ) : (
              <div key={pathname} className="sk-fade-in">
                {children}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
