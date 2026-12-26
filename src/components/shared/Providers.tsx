"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { endpoints } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import type { Lang } from "@/types/api";

export function Providers({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60_000,
            gcTime: 30 * 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
          },
        },
      }),
  );

  const setLang = useAppStore((s) => s.setLang);
  const token = useAppStore((s) => s.token);
  const setAuth = useAppStore((s) => s.setAuth);

  useEffect(() => {
    setLang(lang);
  }, [lang, setLang]);

  useEffect(() => {
    if (!token) return;
    endpoints
      .me()
      .then((freshUser) => setAuth(token, freshUser))
      .catch(() => {});
  }, [token, setAuth]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
