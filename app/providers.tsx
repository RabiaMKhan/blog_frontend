"use client";

import { useEffect, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Toaster } from "sonner";
import { refreshAccessToken } from "@/app/lib/api/client";
import { USER_STORAGE_KEY, readStoredUser, useAuthStore } from "@/app/lib/auth-store";

let browserQueryClient: QueryClient | undefined;

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // 4xx answers (not found, forbidden...) won't change on a retry
        retry: (failureCount, error) =>
          failureCount < 2 && !(isAxiosError(error) && (error.response?.status ?? 500) < 500),
      },
    },
  });
}

function getQueryClient() {
  // Keep server renders isolated and reuse one client in the browser
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

// Restores the session after a reload: the access token is only in memory, so ask for a
// new one with the refresh cookie. Runs once per page load (also under Strict Mode).
let restoreStarted = false;

async function restoreSession() {
  const store = useAuthStore.getState();
  const storedUser = readStoredUser();
  // never logged in on this browser - skip the request that would only 401
  if (!storedUser) {
    store.clear();
    return;
  }
  try {
    const accessToken = await refreshAccessToken();
    useAuthStore.getState().setSession(storedUser, accessToken);
  } catch {
    useAuthStore.getState().clear();
  }
}

function useSessionRestore() {
  useEffect(() => {
    if (!restoreStarted) {
      restoreStarted = true;
      void restoreSession();
    }

    // log in / log out in another tab -> follow it here
    const onStorage = (event: StorageEvent) => {
      if (event.key !== USER_STORAGE_KEY) return;
      if (event.newValue === null) {
        useAuthStore.setState({ status: "guest", user: null, accessToken: null });
        browserQueryClient?.clear();
      } else {
        void restoreSession();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

export default function Providers({ children }: { children: ReactNode }) {
  useSessionRestore();

  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--color-card)",
            border: "1px solid var(--color-field-border)",
            color: "var(--color-light)",
          },
        }}
      />
    </QueryClientProvider>
  );
}
