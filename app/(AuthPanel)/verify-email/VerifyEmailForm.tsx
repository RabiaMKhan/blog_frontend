"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import Button from "@/app/components/Button";
import FormAlert from "@/app/components/FormAlert";
import OtpInput from "@/app/components/OtpInput";
import { authApi } from "@/app/lib/api/auth";
import { getApiError } from "@/app/lib/api/errors";
import { useAuthStore } from "@/app/lib/auth-store";
import { useCountdown } from "@/app/lib/hooks";
import { getSearchParam } from "@/app/utils/format";
import { OTP_LENGTH, validateOtp } from "@/app/utils/validation";

// Same wait the backend enforces between two codes
const RESEND_COOLDOWN_SECONDS = 60;
const emptyCode = () => Array<string>(OTP_LENGTH).fill("");

// Reads ?email= set by the register page. useSearchParams needs a Suspense boundary with Cache Components.
function SentToEmail() {
  const email = useSearchParams().get("email");
  return email ? <span className="font-medium text-light">{email}</span> : <>your email</>;
}

export default function VerifyEmailForm() {
  const [code, setCode] = useState<string[]>(emptyCode);
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  // Starts counting down right away, since the code was just sent
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  useCountdown(cooldown, setCooldown);
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const verify = useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) => authApi.verifyEmail(email, otp),
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      toast.success(`Email verified. Welcome, ${user.firstName}!`);
      router.replace("/");
    },
    onError: (err) => {
      const { status, message } = getApiError(err);
      // wrong, expired or too many attempts - all about the code itself
      if (status === 400 && /code/i.test(message)) setError(message);
      else setFormError(message);
    },
  });

  const resend = useMutation({
    mutationFn: authApi.resendCode,
    onSuccess: () => {
      setCode(emptyCode());
      setNotice("We sent you a new code.");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    },
    onError: (err) => setFormError(getApiError(err).message),
  });

  const handleCodeChange = (next: string[]) => {
    setCode(next);
    setError(undefined);
    setFormError(undefined);
  };

  const getEmail = () => {
    const email = getSearchParam("email")?.trim();
    if (!email) setFormError("We don't know which email to verify. Use the link below to enter it.");
    return email;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNotice(undefined);

    const validationError = validateOtp(code.join(""));
    setError(validationError);
    if (validationError) return;

    const email = getEmail();
    if (email) verify.mutate({ email, otp: code.join("") });
  };

  const handleResend = () => {
    setError(undefined);
    setFormError(undefined);
    setNotice(undefined);
    const email = getEmail();
    if (email) resend.mutate(email);
  };

  return (
    <>
      <div className="mb-8">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-light">
          <MailCheck size={22} />
        </div>
        <h1 className="text-4xl font-medium text-light">Verify your email</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          We sent a {OTP_LENGTH}-digit code to{" "}
          <Suspense fallback="your email">
            <SentToEmail />
          </Suspense>
          . Enter it below to activate your account.
        </p>
      </div>

      <FormAlert>
        {formError}
        {formError?.includes("already verified") && (
          <>
            {" "}
            <Link href="/login" className="underline underline-offset-2">
              Log in
            </Link>
          </>
        )}
      </FormAlert>
      <FormAlert tone="success">{notice}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
        <OtpInput label="Verification code" value={code} onChange={handleCodeChange} error={error} />

        <Button type="submit" className="mt-2" loading={verify.isPending}>
          Verify email
        </Button>
      </form>

      <div className="mt-6 flex flex-col gap-2 text-sm text-muted">
        <p>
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
        <p>
          Wrong email?{" "}
          <Link
            href="/verify-email/send-code"
            className="text-light underline underline-offset-2 hover:text-muted"
          >
            Use a different email
          </Link>
        </p>
      </div>
    </>
  );
}
