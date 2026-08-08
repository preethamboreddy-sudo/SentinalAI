"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useModalLayer } from "@/components/layout/modal-layer-context";

export function ModalLayer() {
  const { isOpen, title, content, closeModal } = useModalLayer();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="rounded-xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title ?? "Dialog"}</DialogTitle>
          <DialogDescription className="sr-only">Modal content</DialogDescription>
        </DialogHeader>
        <div>{content}</div>
      </DialogContent>
    </Dialog>
  );
}
