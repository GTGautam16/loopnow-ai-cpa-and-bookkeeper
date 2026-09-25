"use client";

import type { ReactNode } from "react";
import { AppShell } from "@/components/loopnow/AppShell";
import { LoopnowProvider } from "@/lib/loopnow/LoopnowProvider";

export function LoopnowClientShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <LoopnowProvider>
      <AppShell>{children}</AppShell>
    </LoopnowProvider>
  );
}