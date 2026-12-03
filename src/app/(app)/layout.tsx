import React from "react";
import { AppShell } from "@/components/app-shell";
import { DemoStoreProvider } from "@/components/demo-store";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DemoStoreProvider>
      <AppShell>{children}</AppShell>
    </DemoStoreProvider>
  );
}
