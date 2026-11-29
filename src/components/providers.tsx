"use client";

import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useHistory, useSettings, useWorkspace } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  // Saved state is read after mount so server and browser render the same HTML.
  useEffect(() => {
    void useWorkspace.persist.rehydrate();
    void useSettings.persist.rehydrate();
    void useHistory.persist.rehydrate();
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
      <Toaster position="bottom-center" />
    </ThemeProvider>
  );
}
