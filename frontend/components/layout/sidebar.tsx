"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldAlert,
  FileBarChart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/types/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const NAV_ICONS = {
  "Mission Control": LayoutDashboard,
  Policies: FileText,
  "Risk Center": ShieldAlert,
  "AI Copilot": Bot,
  Reports: FileBarChart,
  Settings: Settings,
} as const;

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = NAV_ICONS[item.label as keyof typeof NAV_ICONS];
        const isActive = pathname === item.href;

        const link = (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-sentinel-surface-secondary text-sentinel-emerald"
                : "text-sentinel-text-secondary hover:bg-sentinel-surface-secondary hover:text-sentinel-text-primary",
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                isActive ? "text-sentinel-emerald" : "text-sentinel-text-muted",
              )}
            />
            {!collapsed ? <span className="truncate font-medium">{item.label}</span> : null}
          </Link>
        );

        if (collapsed) {
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger render={<span className="block">{link}</span>} />
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        }

        return link;
      })}
    </nav>
  );
}

function MonitoringStatus({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="border-t border-sidebar-border px-3 py-4">
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg bg-sentinel-surface-secondary/60 px-3 py-2.5",
          collapsed && "justify-center px-2",
        )}
      >
        <span className="size-2 shrink-0 rounded-full border border-sentinel-text-muted" />
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-sentinel-text-secondary">
              Monitoring not configured
            </p>
            <p className="truncate text-[11px] text-sentinel-text-muted">
              Connect integrations to begin
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Sidebar({ collapsed, onToggleCollapsed }: SidebarProps) {
  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sentinel-sidebar transition-[width] duration-200 md:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
        {!collapsed ? (
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-sentinel-emerald/10">
              <ShieldAlert className="size-4 text-sentinel-emerald" />
            </div>
            <div>
              <p className="text-sm font-semibold text-sentinel-text-primary">SentinelAI</p>
              <p className="text-[11px] text-sentinel-text-muted">Continuous Trust</p>
            </div>
          </Link>
        ) : (
          <Link href="/" className="mx-auto flex size-8 items-center justify-center rounded-lg bg-sentinel-emerald/10">
            <ShieldAlert className="size-4 text-sentinel-emerald" />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleCollapsed}
          className="hidden text-sentinel-text-muted hover:text-sentinel-text-primary lg:inline-flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </Button>
      </div>

      <SidebarNav collapsed={collapsed} />
      <MonitoringStatus collapsed={collapsed} />
    </aside>
  );
}

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label="Open navigation"
          />
        }
      >
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 border-sidebar-border bg-sentinel-sidebar p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-sentinel-emerald/10">
              <ShieldAlert className="size-4 text-sentinel-emerald" />
            </div>
            <div>
              <p className="text-sm font-semibold">SentinelAI</p>
              <p className="text-[11px] text-muted-foreground">Continuous Trust</p>
            </div>
          </div>
        </div>
        <SidebarNav collapsed={false} />
        <MonitoringStatus collapsed={false} />
      </SheetContent>
    </Sheet>
  );
}
