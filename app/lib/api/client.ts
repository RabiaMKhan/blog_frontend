"use client";

import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/app/lib/auth-store";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8020/api/v1";

// withCredentials sends the httpOnly refresh cookie to /auth/* routes
export const api = axios.create({ baseURL: API_URL, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---------- Refreshing the access token ----------

let refreshPromise: Promise<string> | null = null;

// The backend rotates the refresh token on every refresh and treats an old token being sent
// again as theft (it logs the user out everywhere). So only one refresh may run at a time:
// - inside this tab, callers share one promise
// - across tabs, a Web Lock makes each tab wait its turn; the next tab then sends the
//   cookie the previous refresh just set
async function withRefreshLock<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return await navigator.locks.request("blog-refresh-token", fn);
  }
  return fn();
}

export function refreshAccessToken(): Promise<string> {
  refreshPromise ??= withRefreshLock(async () => {
    // plain axios, so this call skips the interceptors below
    const { data } = await axios.post<{ accessToken: string }>(
      `${API_URL}/auth/refresh-token`,
      null,
      { withCredentials: true },
    );
    useAuthStore.getState().setAccessToken(data.accessToken);
    return data.accessToken;
  }).finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

// a 401 from these is a wrong password or a dead session, not an expired access token
const NO_REFRESH_PATHS = ["/auth/login", "/auth/refresh-token", "/auth/logout"];

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;
    const hadToken = Boolean(config?.headers?.Authorization);

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retried ||
      !hadToken ||
      NO_REFRESH_PATHS.some((path) => config.url?.startsWith(path))
    ) {
      throw error;
    }

    config._retried = true;
    try {
      const token = await refreshAccessToken();
      config.headers.Authorization = `Bearer ${token}`;
      return api(config);
    } catch {
      // the session is over (logged out elsewhere, password reset, or expired)
      useAuthStore.getState().clear();
      throw error;
    }
  },
);
