"use client";

import { Bell, Moon, Search, Sun, User } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MobileSidebar } from "@/components/layout/sidebar";
import { useCommandCenter } from "@/hooks/use-command-center";

interface TopBarProps {
  title: string;
  description?: string;
}

export function TopBar({ title, description }: TopBarProps) {
  const { setOpen } = useCommandCenter();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <MobileSidebar />
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground md:text-xl">
            {title}
          </h1>
          {description ? (
            <p className="hidden truncate text-sm text-muted-foreground sm:block">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="hidden h-9 gap-2 px-3 text-muted-foreground sm:inline-flex"
          onClick={() => setOpen(true)}
        >
          <Search className="size-3.5" />
          <span className="text-xs">Command Center</span>
          <kbd className="pointer-events-none hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium lg:inline-block">
            Ctrl K
          </kbd>
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          className="sm:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open command center"
        >
          <Search className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Notifications"
          disabled
          title="Notifications coming soon"
        >
          <Bell className="size-4 text-muted-foreground" />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="size-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon-sm" className="rounded-full" aria-label="User menu" />
            }
          >
            <Avatar className="size-7">
              <AvatarFallback className="bg-sentinel-surface-secondary text-xs">
                <User className="size-3.5" />
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>Profile (coming soon)</DropdownMenuItem>
            <DropdownMenuItem disabled>Sign out (coming soon)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
