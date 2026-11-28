"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import Button from "@/app/components/Button";
import FormAlert from "@/app/components/FormAlert";
import TextInput from "@/app/components/TextInput";
import { authApi } from "@/app/lib/api/auth";
import { getApiError } from "@/app/lib/api/errors";
import type { SendCodeFormErrors, SendCodeFormValues } from "@/app/utils/types";
import { OTP_LENGTH, validateSendCodeForm } from "@/app/utils/validation";

const initialValues: SendCodeFormValues = { email: "" };

export default function SendCodeForm() {
  const [values, setValues] = useState<SendCodeFormValues>(initialValues);
  const [errors, setErrors] = useState<SendCodeFormErrors>({});
  const [formError, setFormError] = useState<string>();
  const router = useRouter();

  const goToVerify = (email: string) =>
    router.push(`/verify-email?email=${encodeURIComponent(email)}`);

  const sendCode = useMutation({
    mutationFn: authApi.resendCode,
    onSuccess: (_data, email) => goToVerify(email),
    onError: (error, email) => {
      const { status, message } = getApiError(error);
      if (status === 404) {
        setErrors({ email: message });
        return;
      }
      // "Please wait N seconds" - a code was sent a moment ago, so it can be used now
      if (status === 429 && message.startsWith("Please wait")) {
        goToVerify(email);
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

    const validationErrors = validateSendCodeForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    sendCode.mutate(values.email.trim());
  };

  return (
    <>
      <div className="mb-8">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-light">
          <Mail size={22} />
        </div>
        <h1 className="text-4xl font-medium text-light">Verify your email</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Enter the email you signed up with and we&apos;ll send you a {OTP_LENGTH}-digit
          verification code.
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

        <Button type="submit" className="mt-2" loading={sendCode.isPending}>
          Send code
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already verified?{" "}
        <Link href="/login" className="text-light underline underline-offset-2 hover:text-muted">
          Back to log in
        </Link>
      </p>
    </>
  );
}
