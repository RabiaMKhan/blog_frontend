"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import Button from "@/app/components/Button";
import FormAlert from "@/app/components/FormAlert";
import TextInput from "@/app/components/TextInput";
import { authApi } from "@/app/lib/api/auth";
import { getApiError } from "@/app/lib/api/errors";
import type { SendCodeFormErrors, SendCodeFormValues } from "@/app/utils/types";
import { OTP_LENGTH, validateSendCodeForm } from "@/app/utils/validation";

export default function ForgotPasswordForm() {
  const [values, setValues] = useState<SendCodeFormValues>({ email: "" });
  const [errors, setErrors] = useState<SendCodeFormErrors>({});
  const [formError, setFormError] = useState<string>();
  const router = useRouter();

  // The backend gives the same answer whether or not the email has an account
  const requestCode = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (_data, email) => router.push(`/reset-password?email=${encodeURIComponent(email)}`),
    onError: (error) => setFormError(getApiError(error).message),
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError(undefined);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateSendCodeForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    requestCode.mutate(values.email.trim());
  };

  return (
    <>
      <div className="mb-8">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-light">
          <KeyRound size={22} />
        </div>
        <h1 className="text-4xl font-medium text-light">Forgot your password?</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Enter your account&apos;s email and we&apos;ll send you a {OTP_LENGTH}-digit code to set
          a new password.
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

        <Button type="submit" className="mt-2" loading={requestCode.isPending}>
          Send reset code
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Remembered it?{" "}
        <Link href="/login" className="text-light underline underline-offset-2 hover:text-muted">
          Back to log in
        </Link>
      </p>
    </>
  );
}
