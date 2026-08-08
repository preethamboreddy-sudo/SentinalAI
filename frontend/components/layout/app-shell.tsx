"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { DrawerLayer } from "@/components/layout/drawer-layer";
import { ModalLayer } from "@/components/layout/modal-layer";
import { DrawerLayerProvider } from "@/components/layout/drawer-layer-context";
import { ModalLayerProvider } from "@/components/layout/modal-layer-context";
import {
  CommandCenter,
  CommandCenterProvider,
} from "@/hooks/use-command-center";

interface AppShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function AppShell({ title, description, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <CommandCenterProvider>
      <DrawerLayerProvider>
        <ModalLayerProvider>
          <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar
              collapsed={collapsed}
              onToggleCollapsed={() => setCollapsed((value) => !value)}
            />
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              <TopBar title={title} description={description} />
              <main className="flex-1 overflow-y-auto">
                <div className="mx-auto w-full max-w-[1400px] px-4 py-6 md:px-6 md:py-8">
                  {children}
                </div>
              </main>
            </div>
          </div>
          <DrawerLayer />
          <ModalLayer />
          <CommandCenter />
        </ModalLayerProvider>
      </DrawerLayerProvider>
    </CommandCenterProvider>
  );
}
