"use client";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useDrawerLayer } from "@/components/layout/drawer-layer-context";

export function DrawerLayer() {
  const { isOpen, title, content, closeDrawer } = useDrawerLayer();

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent side="right" className="w-full border-border bg-background sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{title ?? "Details"}</SheetTitle>
          <SheetDescription className="sr-only">Investigation and detail panel</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 pb-6">{content}</div>
      </SheetContent>
    </Sheet>
  );
}
