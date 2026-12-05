"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { AppStoreProvider, useStore } from "@/lib/store";

function BootSplash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)] shadow-[0_10px_40px_-10px_rgba(37,211,102,0.8)]">
          <span className="text-2xl font-black text-[#052e26]">A</span>
          <span className="absolute inset-0 animate-ping rounded-2xl bg-[var(--primary)] opacity-20" />
        </div>
        <div className="space-y-1 text-center">
          <p className="text-sm font-semibold tracking-tight">Arrise Digital</p>
          <p className="text-xs text-[var(--muted)]">Loading your workspace…</p>
        </div>
      </div>
    </div>
  );
}

function HydrationGate({ children }: { children: React.ReactNode }) {
  const { hydrated } = useStore();
  if (!hydrated) return <BootSplash />;
  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AppStoreProvider>
        <HydrationGate>{children}</HydrationGate>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              background: "var(--surface)",
              color: "var(--text)",
              border: "1px solid var(--border)",
            },
          }}
        />
      </AppStoreProvider>
    </ThemeProvider>
  );
}
