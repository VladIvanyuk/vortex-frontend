"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";

import { redirectToLogin, showSessionExpiryNotice } from "@/features/auth/utils/session-expiry";
import { createQueryClient } from "@/lib/api/query-client";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => createQueryClient(redirectToLogin));

  useEffect(showSessionExpiryNotice, []);

  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster theme="dark" style={{ fontFamily: "inherit" }} />
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
