"use client";

import * as React from "react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

interface ModalLayerContextValue {
  isOpen: boolean;
  title?: string;
  content?: React.ReactNode;
  openModal: (options: { title: string; content: React.ReactNode }) => void;
  closeModal: () => void;
}

const ModalLayerContext = createContext<ModalLayerContextValue | null>(null);

export function ModalLayerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState<string>();
  const [content, setContent] = useState<React.ReactNode>();

  const openModal = useCallback(
    (options: { title: string; content: React.ReactNode }) => {
      setTitle(options.title);
      setContent(options.content);
      setIsOpen(true);
    },
    [],
  );

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({ isOpen, title, content, openModal, closeModal }),
    [isOpen, title, content, openModal, closeModal],
  );

  return (
    <ModalLayerContext.Provider value={value}>{children}</ModalLayerContext.Provider>
  );
}

export function useModalLayer() {
  const context = useContext(ModalLayerContext);
  if (!context) {
    throw new Error("useModalLayer must be used within ModalLayerProvider");
  }
  return context;
}
