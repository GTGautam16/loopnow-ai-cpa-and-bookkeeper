"use client";

import {
  Bell,
  ChevronDown,
  Command,
  LayoutDashboard,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Activity,
  ClipboardCheck,
  FileClock,
  Settings2,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const workspaceLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/receipts", label: "Receipts", icon: ReceiptText },
  { to: "/expenses", label: "Expenses", icon: Table2 },
  { to: "/reviews", label: "Reviews", icon: ClipboardCheck, count: "3" },
] as const;

const adminLinks = [
  { to: "/admin/agent-runs", label: "Agent Runs", icon: Activity },
  { to: "/admin/audit", label: "Audit Trail", icon: FileClock },
  { to: "/admin/evaluation", label: "Evaluation", icon: ScanLine },
  { to: "/admin/security", label: "Security", icon: ShieldCheck },
  { to: "/admin/settings", label: "Settings", icon: Settings2 },
  { to: "/admin/system", label: "System Health", icon: SlidersHorizontal },
] as const;

type NavLink =
  | (typeof workspaceLinks)[number]
  | (typeof adminLinks)[number];

interface NavItemProps {
  link: NavLink;
  onNavigate: () => void;
  pathname: string;
}

function NavItem({ link, onNavigate, pathname }: NavItemProps) {
  const Icon = link.icon;

  return (
    <Link
      href={link.to}
      onClick={onNavigate}
      className={cn(
        "group flex h-9 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-foreground",
        pathname === link.to &&
          "bg-sidebar-accent text-sidebar-accent-foreground"
      )}
    >
      <Icon className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />

      <span className="flex-1">{link.label}</span>

      {"count" in link ? (
        <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
          {link.count}
        </span>
      ) : null}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() ?? "/";

  const title =
    pathname === "/dashboard"
      ? "Dashboard"
      : pathname === "/receipts"
        ? "Receipts"
        : pathname === "/expenses"
          ? "Expenses"
          : pathname === "/reviews"
            ? "Reviews"
            : pathname.includes("agent-runs")
              ? "Agent Runs"
              : pathname.includes("audit")
                ? "Audit Trail"
                : pathname.includes("evaluation")
                  ? "Evaluation"
                  : pathname.includes("security")
                    ? "Security"
                    : pathname.includes("settings")
                      ? "Settings"
                      : pathname.includes("system")
                        ? "System Health"
                        : "Workspace";

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Button
        variant="outline"
        size="icon"
        aria-label="Open navigation"
        title="Open navigation"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex border-border bg-card lg:hidden"
      >
        <Menu />
      </Button>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar px-3 py-4 transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-2 pb-7">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            onClick={closeMobile}
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </span>

            <span>
              <span className="block text-sm font-semibold tracking-tight">
                loopnow
              </span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                CPA Copilot
              </span>
            </span>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Close navigation"
            title="Close navigation"
            onClick={closeMobile}
            className="lg:hidden"
          >
            <X />
          </Button>
        </div>

        <div className="mb-6 rounded-md border border-sidebar-border bg-card/40 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Workspace
            </span>
            <span className="size-1.5 rounded-full bg-primary" />
          </div>

          <p className="mt-1 truncate text-sm font-medium">
            Demo Company Ltd.
          </p>

          <p className="mt-0.5 text-[11px] text-muted-foreground">
            CA · 8F4-2B7-19A
          </p>
        </div>

        <nav
          className="app-scrollbar flex-1 space-y-6 overflow-y-auto px-1"
          aria-label="Primary navigation"
        >
          <div>
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Workspace
            </p>

            <div className="space-y-1">
              {workspaceLinks.map((link) => (
                <NavItem
                  key={link.to}
                  link={link}
                  pathname={pathname}
                  onNavigate={closeMobile}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Administration
            </p>

            <div className="space-y-1">
              {adminLinks.map((link) => (
                <NavItem
                  key={link.to}
                  link={link}
                  pathname={pathname}
                  onNavigate={closeMobile}
                />
              ))}
            </div>
          </div>
        </nav>

        <div className="mt-5 border-t border-sidebar-border pt-4">
          <div className="flex items-center gap-2.5 px-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
              DV
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium">
                Devon Vale
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                Administrator
              </span>
            </span>

            <ChevronDown className="size-3.5 text-muted-foreground" />
          </div>
        </div>
      </aside>

      {mobileOpen ? (
        <button
          aria-label="Close navigation overlay"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-background/70 lg:hidden"
        />
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border bg-background/95 px-5 backdrop-blur lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3 pl-12 lg:pl-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span>Demo Company</span>
                <span>/</span>
                <span className="text-foreground">{title}</span>
              </div>

              <h1 className="truncate text-lg font-semibold tracking-tight">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="hidden gap-2 text-muted-foreground sm:flex"
            >
              <Command className="size-3.5" />
              Search
              <kbd className="rounded border border-border px-1 text-[10px]">
                ⌘K
              </kbd>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              title="Notifications"
              className="relative"
            >
              <Bell />
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" />
            </Button>

            <div className="hidden h-5 w-px bg-border sm:block" />

            <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
              DV
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1800px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}