"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import Button from "@/app/components/Button";
import FormAlert from "@/app/components/FormAlert";
import OtpInput from "@/app/components/OtpInput";
import TextInput from "@/app/components/TextInput";
import { authApi } from "@/app/lib/api/auth";
import { getApiError } from "@/app/lib/api/errors";
import { useCountdown } from "@/app/lib/hooks";
import { getSearchParam } from "@/app/utils/format";
import type { ResetPasswordFormErrors } from "@/app/utils/types";
import { OTP_LENGTH, getFieldErrors, resetPasswordSchema } from "@/app/utils/validation";

const RESEND_COOLDOWN_SECONDS = 60;
const emptyCode = () => Array<string>(OTP_LENGTH).fill("");

function SentToEmail() {
  const email = useSearchParams().get("email");
  return email ? <span className="font-medium text-light">{email}</span> : <>your email</>;
}

export default function ResetPasswordForm() {
  const [code, setCode] = useState<string[]>(emptyCode);
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState<ResetPasswordFormErrors>({});
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  useCountdown(cooldown, setCooldown);
  const router = useRouter();

  const reset = useMutation({
    mutationFn: ({ email, otp, newPassword }: { email: string; otp: string; newPassword: string }) =>
      authApi.resetPassword(email, otp, newPassword),
    onSuccess: () => {
      toast.success("Password changed. Log in with your new password.");
      router.replace("/login");
    },
    onError: (error) => {
      const { status, message } = getApiError(error);
      if (status === 400 && /code/i.test(message)) setErrors({ otp: message });
      else setFormError(message);
    },
  });

  const resend = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      setCode(emptyCode());
      setNotice("If the email has an account, a new code is on its way.");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    },
    onError: (error) => setFormError(getApiError(error).message),
  });

  const clearMessages = () => {
    setFormError(undefined);
    setNotice(undefined);
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    clearMessages();
  };

  const getEmail = () => {
    const email = getSearchParam("email")?.trim();
    if (!email) setFormError("We don't know which account to reset. Start again from Forgot password.");
    return email;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    const values = { otp: code.join(""), ...passwords };
    const validationErrors = getFieldErrors(resetPasswordSchema, values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const email = getEmail();
    if (email) reset.mutate({ email, otp: values.otp, newPassword: values.newPassword });
  };

  const handleResend = () => {
    clearMessages();
    const email = getEmail();
    if (email) resend.mutate(email);
  };

  return (
    <>
      <div className="mb-8">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-light">
          <LockKeyhole size={22} />
        </div>
        <h1 className="text-4xl font-medium text-light">Set a new password</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          If{" "}
          <Suspense fallback="your email">
            <SentToEmail />
          </Suspense>{" "}
          has an account, we sent it a {OTP_LENGTH}-digit code. Enter it with your new password.
        </p>
      </div>

      <FormAlert>
        {formError}
        {formError?.includes("Forgot password") && (
          <>
            {" "}
            <Link href="/forgot-password" className="underline underline-offset-2">
              Start again
            </Link>
          </>
        )}
      </FormAlert>
      <FormAlert tone="success">{notice}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
        <OtpInput
          label="Reset code"
          value={code}
          onChange={(next) => {
            setCode(next);
            setErrors((prev) => ({ ...prev, otp: undefined }));
            clearMessages();
          }}
          error={errors.otp}
        />
        <TextInput
          label="New password"
          name="newPassword"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={passwords.newPassword}
          onChange={handlePasswordChange}
          error={errors.newPassword}
        />
        <TextInput
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          placeholder="Type it again"
          autoComplete="new-password"
          value={passwords.confirmPassword}
          onChange={handlePasswordChange}
          error={errors.confirmPassword}
        />

        <Button type="submit" className="mt-2" loading={reset.isPending}>
          Reset password
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Didn&apos;t get the code?{" "}
        {cooldown > 0 ? (
          <span>Resend in 0:{String(cooldown).padStart(2, "0")}</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resend.isPending}
            className="cursor-pointer text-light underline underline-offset-2 hover:text-muted disabled:opacity-60"
          >
            {resend.isPending ? "Sending..." : "Resend code"}
          </button>
        )}
      </p>
    </>
  );
}
