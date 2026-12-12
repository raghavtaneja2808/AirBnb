"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

/** Lets any client component load data with TanStack Query. */
export function QueryProvider({ children }: { children: ReactNode }) {
  // useState keeps one client for the whole visit. Answers are reused for a minute.
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
