"use client";

import { api } from "./client";
import type { LoginFormValues, RegisterFormValues, User } from "@/app/utils/types";

interface SessionResponse {
  message: string;
  accessToken: string;
  user: User;
}

interface MessageResponse {
  message: string;
}

export const authApi = {
  register: (values: RegisterFormValues) =>
    api.post<MessageResponse & { user: User }>("/auth/sign-up", values).then((r) => r.data),

  // logs the user in too: returns tokens like /login
  verifyEmail: (email: string, otp: string) =>
    api.post<SessionResponse>("/auth/verify-otp", { email, otp }).then((r) => r.data),

  resendCode: (email: string) =>
    api.post<MessageResponse>("/auth/resend-otp", { email }).then((r) => r.data),

  login: (values: LoginFormValues) =>
    api.post<SessionResponse>("/auth/login", values).then((r) => r.data),

  logout: () => api.post<MessageResponse>("/auth/logout").then((r) => r.data),

  forgotPassword: (email: string) =>
    api.post<MessageResponse>("/auth/forgot-password", { email }).then((r) => r.data),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    api
      .post<MessageResponse>("/auth/reset-password", { email, otp, newPassword })
      .then((r) => r.data),

  // other devices are logged out; this one gets a new access token
  changePassword: (currentPassword: string, newPassword: string) =>
    api
      .patch<MessageResponse & { accessToken: string }>("/auth/change-password", {
        currentPassword,
        newPassword,
      })
      .then((r) => r.data),
};
