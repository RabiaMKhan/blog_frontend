import { isAxiosError } from "axios";

// Every error from blog_backend has this shape
interface ApiErrorBody {
  error?: {
    status?: number;
    message?: string;
    errors?: Record<string, string>;
  };
}

export interface ApiError {
  status?: number;
  message: string;
  fieldErrors: Record<string, string>;
}

export function getApiError(error: unknown, fallback = "Something went wrong. Please try again."): ApiError {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return {
        message: "Can't reach the server. Check your connection and try again.",
        fieldErrors: {},
      };
    }
    const body = error.response.data?.error;
    return {
      status: error.response.status,
      message: body?.message || fallback,
      fieldErrors: body?.errors ?? {},
    };
  }
  return { message: fallback, fieldErrors: {} };
}

export const getErrorMessage = (error: unknown, fallback?: string) =>
  getApiError(error, fallback).message;
