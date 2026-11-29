"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Button from "@/app/components/Button";
import FormAlert from "@/app/components/FormAlert";
import TextInput from "@/app/components/TextInput";
import { authApi } from "@/app/lib/api/auth";
import { getApiError } from "@/app/lib/api/errors";
import { useAuthStore } from "@/app/lib/auth-store";
import { useRedirectIfAuthenticated } from "@/app/lib/hooks";
import type { LoginFormErrors, LoginFormValues } from "@/app/utils/types";
import { validateLoginForm } from "@/app/utils/validation";

const initialValues: LoginFormValues = { email: "", password: "" };

export default function LoginForm() {
  const [values, setValues] = useState<LoginFormValues>(initialValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<string>();
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  // sends the user to ?next= once they are logged in
  useRedirectIfAuthenticated();

  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      toast.success(`Welcome back, ${user.firstName}!`);
    },
    onError: async (error) => {
      const { status, message } = getApiError(error);
      const email = values.email.trim();

      // right password, but the email was never verified: send a code and go verify it
      if (status === 403) {
        // a 429 here only means a code was sent a moment ago, so carry on either way
        await authApi.resendCode(email).catch(() => undefined);
        toast.info("Please verify your email first. Check your inbox for the code.");
        router.push(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }
      setFormError(message);
    },
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear the field's error as soon as the user edits it
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError(undefined);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateLoginForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    login.mutate({ email: values.email.trim(), password: values.password });
  };

  return (
    <>
      <div className="mb-8">
        <h1 className="text-4xl font-medium text-light">Welcome back</h1>
        <p className="mt-3 text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-light underline underline-offset-2 hover:text-muted">
            Sign up
          </Link>
        </p>
      </div>

      <FormAlert>{formError}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
        <TextInput
          label="Email"
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />

        <div className="flex flex-col">
          <TextInput
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
          />
          <div className="flex justify-between gap-4">
            <Link
              href="/verify-email/send-code"
              className="text-xs text-muted transition hover:text-light"
            >
              Verify email
            </Link>
            <Link href="/forgot-password" className="text-xs text-muted transition hover:text-light">
              Forgot password
            </Link>
          </div>
        </div>

        <Button type="submit" className="mt-4" loading={login.isPending}>
          Log in
        </Button>
      </form>
    </>
  );
}
