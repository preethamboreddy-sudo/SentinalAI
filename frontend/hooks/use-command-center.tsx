"use client";

import * as React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bot,
  FileBarChart,
  FileText,
  LayoutDashboard,
  Settings,
  ShieldAlert,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { NAV_ITEMS } from "@/types/navigation";

const COMMAND_ICONS = {
  "Mission Control": LayoutDashboard,
  Policies: FileText,
  "Risk Center": ShieldAlert,
  "AI Copilot": Bot,
  Reports: FileBarChart,
  Settings: Settings,
} as const;

interface CommandCenterContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const CommandCenterContext = createContext<CommandCenterContextValue | null>(null);

export function CommandCenterProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo(() => ({ open, setOpen }), [open]);

  return (
    <CommandCenterContext.Provider value={value}>{children}</CommandCenterContext.Provider>
  );
}

export function useCommandCenter() {
  const context = useContext(CommandCenterContext);
  if (!context) {
    throw new Error("useCommandCenter must be used within CommandCenterProvider");
  }
  return context;
}

export function CommandCenter() {
  const router = useRouter();
  const { open, setOpen } = useCommandCenter();

  const navigate = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router, setOpen],
  );

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Command Center">
      <CommandInput placeholder="Search workspaces..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = COMMAND_ICONS[item.label as keyof typeof COMMAND_ICONS];
            return (
              <CommandItem key={item.href} onSelect={() => navigate(item.href)}>
                <Icon className="size-4" />
                <div className="flex flex-col">
                  <span>{item.label}</span>
                  <span className="text-xs text-muted-foreground">{item.description}</span>
                </div>
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem disabled>Upload policy (coming soon)</CommandItem>
          <CommandItem disabled>Run scan (coming soon)</CommandItem>
          <CommandItem disabled>Generate audit report (coming soon)</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
