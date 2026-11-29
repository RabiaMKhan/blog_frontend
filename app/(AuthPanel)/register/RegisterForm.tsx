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
import { useRedirectIfAuthenticated } from "@/app/lib/hooks";
import type { RegisterFormErrors, RegisterFormValues } from "@/app/utils/types";
import { validateRegisterForm } from "@/app/utils/validation";

const initialValues: RegisterFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

export default function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>(initialValues);
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [formError, setFormError] = useState<string>();
  const router = useRouter();
  useRedirectIfAuthenticated();

  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: (_data, submitted) => {
      toast.success("Account created. We sent a code to your email.");
      router.push(`/verify-email?email=${encodeURIComponent(submitted.email)}`);
    },
    onError: (error) => {
      const { status, message, fieldErrors } = getApiError(error);
      // 409: the email already has an account
      if (status === 409 || fieldErrors.email) {
        setErrors((prev) => ({ ...prev, email: fieldErrors.email ?? message }));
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

    const validationErrors = validateRegisterForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    register.mutate({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      password: values.password,
    });
  };

  return (
    <>
      <div className="mb-8">
        <h1 className="text-4xl font-medium text-light">Create an account</h1>
        <p className="mt-3 text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-light underline underline-offset-2 hover:text-muted">
            Log in
          </Link>
        </p>
      </div>

      <FormAlert>{formError}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
        <div className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2">
          <TextInput
            label="First name"
            name="firstName"
            placeholder="First name"
            autoComplete="given-name"
            value={values.firstName}
            onChange={handleChange}
            error={errors.firstName}
          />
          <TextInput
            label="Last name"
            name="lastName"
            placeholder="Last name"
            autoComplete="family-name"
            value={values.lastName}
            onChange={handleChange}
            error={errors.lastName}
          />
        </div>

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

        <TextInput
          label="Password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button type="submit" className="mt-2" loading={register.isPending}>
          Create account
        </Button>
      </form>
    </>
  );
}
