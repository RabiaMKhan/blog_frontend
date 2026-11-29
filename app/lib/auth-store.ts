"use client";

import { create } from "zustand";
import type { User } from "@/app/utils/types";

// "loading" until we know whether the refresh cookie still gives a session
export type AuthStatus = "loading" | "authenticated" | "guest";

interface AuthState {
  status: AuthStatus;
  user: User | null;
  // Kept in memory only. The refresh token lives in an httpOnly cookie that JS can't read.
  accessToken: string | null;
  // true after the user clicked "Log out", so protected pages go home instead of to login
  loggedOutByUser: boolean;
  setSession: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  clear: (options?: { byUser?: boolean }) => void;
}

// Public profile fields saved in localStorage, so a reload knows a session may exist and
// shows the user's name right away. Never holds a token.
export const USER_STORAGE_KEY = "blog:user";

export function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user: User | null) {
  try {
    if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // private mode or storage full - the session still works for this tab
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  status: "loading",
  user: null,
  accessToken: null,
  loggedOutByUser: false,
  setSession: (user, accessToken) => {
    writeStoredUser(user);
    set({ status: "authenticated", user, accessToken, loggedOutByUser: false });
  },
  setAccessToken: (accessToken) => set({ accessToken }),
  clear: ({ byUser = false } = {}) => {
    writeStoredUser(null);
    set({ status: "guest", user: null, accessToken: null, loggedOutByUser: byUser });
  },
}));

// Shorthand for components
export const useAuth = () => {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  return {
    status,
    user,
    isAuthenticated: status === "authenticated",
    // the admin account manages the app; only users can write posts, comment and like
    canWrite: status === "authenticated" && user?.role === "user",
  };
};
