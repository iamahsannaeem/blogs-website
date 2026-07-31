"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }));
  const { setSession, clear } = useAuthStore();
  useEffect(() => { api.post("/auth/refresh").then(({ data }) => setSession(data.user, data.accessToken)).catch(clear); }, [setSession, clear]);
  return <QueryClientProvider client={client}><TooltipProvider>{children}</TooltipProvider><Toaster richColors position="top-right" /></QueryClientProvider>;
}
