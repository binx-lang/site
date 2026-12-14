"use client";

import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";

import { DocsSidebar, type SidebarGroup } from "@/components/docs/docs-sidebar";
import type { SearchChunk } from "@/components/docs/docs-search";

/** The docs sidebar as a drawer on small screens. */
export function MobileDocsNav({ groups, index }: { groups: SidebarGroup[]; index: SearchChunk[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm lg:hidden">
        <Menu className="size-4" /> Docs menu
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 dark:bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="bg-background fixed inset-y-0 start-0 z-50 w-[min(20rem,85vw)] overflow-y-auto border-e p-5 shadow-xl"
        >
          <div className="mb-5 flex items-center justify-between">
            <Dialog.Title className="font-semibold">Documentation</Dialog.Title>
            <Dialog.Close aria-label="Close" className="text-muted-foreground hover:text-foreground">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <DocsSidebar groups={groups} index={index} onNavigate={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
