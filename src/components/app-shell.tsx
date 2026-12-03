"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Cpu,
  FileSpreadsheet,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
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
  const { state, hydrated, setActiveRole } = useDemoStore();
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

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = () => {
    router.push("/login");
  };

  const renderNavLinks = (compact: boolean) =>
    NAV_GROUPS.map((group) => {
      const items = visibleItems.filter((item) => item.group === group);
      if (items.length === 0) return null;

      return (
        <div key={group} className="mb-4">
          {!compact && (
            <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {group}
            </div>
          )}
          <div className="space-y-1">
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
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                  } ${compact ? "justify-center px-2" : ""}`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!compact && <span className="truncate">{item.label}</span>}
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
        className={`hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-panel)] transition-[width] duration-200 ${
          sidebarCollapsed ? "lg:w-[76px]" : "lg:w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
          <Link
            href="/"
            className={`flex items-center gap-2.5 overflow-hidden ${
              sidebarCollapsed ? "justify-center w-full" : ""
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-sm font-bold text-white">
              VL
            </span>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-tight text-[var(--ink-primary)]">
                  VEOMA LABS
                </div>
                <div className="truncate text-[11px] text-[var(--ink-muted)]">
                  3D Print Operations ERP
                </div>
              </div>
            )}
          </Link>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-[var(--border-subtle)] py-2">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-2.5 py-4"
        >
          {renderNavLinks(sidebarCollapsed)}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-3">
          {!sidebarCollapsed ? (
            <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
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
                  title="Go to Login screen"
                  aria-label="Go to Login screen"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
              <select
                aria-label="Preview RBAC Role"
                value={state.activeRole}
                onChange={(e) => setActiveRole(e.target.value as UserRole)}
                className="min-h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 text-[11px] font-medium text-[var(--ink-secondary)]"
              >
                {ALL_ROLES.map((role) => (
                  <option key={role} value={role}>
                    Role: {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              title="Go to Login screen"
              aria-label="Go to Login screen"
              className="flex h-11 w-full items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
            >
              <LogOut className="h-5 w-5" />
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
          <aside className="fixed inset-y-0 left-0 flex w-[85vw] max-w-[300px] flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-panel)] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-sm font-bold text-white">
                  VL
                </span>
                <div>
                  <div className="text-sm font-bold tracking-tight">VEOMA LABS</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    3D Print Operations
                  </div>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavLinks(false)}
            </nav>

            <div className="border-t border-[var(--border-subtle)] p-3">
              <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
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
                    className="flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Login</span>
                  </button>
                </div>
                <select
                  aria-label="Preview RBAC Role"
                  value={state.activeRole}
                  onChange={(e) => setActiveRole(e.target.value as UserRole)}
                  className="min-h-10 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 text-xs font-medium text-[var(--ink-secondary)]"
                >
                  {ALL_ROLES.map((role) => (
                    <option key={role} value={role}>
                      Preview Role: {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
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
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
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
