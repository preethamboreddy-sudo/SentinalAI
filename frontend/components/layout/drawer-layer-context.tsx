"use client";

import * as React from "react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

interface DrawerLayerContextValue {
  isOpen: boolean;
  title?: string;
  content?: React.ReactNode;
  openDrawer: (options: { title: string; content: React.ReactNode }) => void;
  closeDrawer: () => void;
}

const DrawerLayerContext = createContext<DrawerLayerContextValue | null>(null);

export function DrawerLayerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState<string>();
  const [content, setContent] = useState<React.ReactNode>();

  const openDrawer = useCallback(
    (options: { title: string; content: React.ReactNode }) => {
      setTitle(options.title);
      setContent(options.content);
      setIsOpen(true);
    },
    [],
  );

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({ isOpen, title, content, openDrawer, closeDrawer }),
    [isOpen, title, content, openDrawer, closeDrawer],
  );

  return (
    <DrawerLayerContext.Provider value={value}>{children}</DrawerLayerContext.Provider>
  );
}

export function useDrawerLayer() {
  const context = useContext(DrawerLayerContext);
  if (!context) {
    throw new Error("useDrawerLayer must be used within DrawerLayerProvider");
  }
  return context;
}
