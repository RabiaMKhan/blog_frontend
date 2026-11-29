"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Avatar from "@/app/components/Avatar";
import Button from "@/app/components/Button";
import FormAlert from "@/app/components/FormAlert";
import TextInput from "@/app/components/TextInput";
import { authApi } from "@/app/lib/api/auth";
import { getApiError } from "@/app/lib/api/errors";
import { useAuth, useAuthStore } from "@/app/lib/auth-store";
import { fullName } from "@/app/utils/format";
import type { ChangePasswordFormErrors, ChangePasswordFormValues } from "@/app/utils/types";
import { changePasswordSchema, getFieldErrors } from "@/app/utils/validation";

const emptyForm: ChangePasswordFormValues = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function Settings() {
  const { user } = useAuth();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState<ChangePasswordFormErrors>({});
  const [formError, setFormError] = useState<string>();

  const changePassword = useMutation({
    mutationFn: () => authApi.changePassword(values.currentPassword, values.newPassword),
    onSuccess: ({ accessToken }) => {
      // the API ended every other session and gave this device a fresh one
      setAccessToken(accessToken);
      setValues(emptyForm);
      toast.success("Password changed. Other devices have been logged out.");
    },
    onError: (error) => {
      const { message, fieldErrors } = getApiError(error);
      if (fieldErrors.currentPassword) setErrors({ currentPassword: fieldErrors.currentPassword });
      else setFormError(message);
    },
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError(undefined);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = getFieldErrors(changePasswordSchema, values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    changePassword.mutate();
  };

  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="mb-6 text-2xl font-medium text-light">Settings</h1>

      <section className="rounded-2xl bg-card p-6 sm:p-8">
        <h2 className="text-lg font-medium text-light">Profile</h2>
        <div className="mt-5 flex items-center gap-4">
          <Avatar person={user} size="lg" />
          <div className="min-w-0">
            <p className="truncate font-medium text-light">{fullName(user)}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <span className="ml-auto rounded-full bg-field px-3 py-1 text-xs capitalize text-light/80">
            {user.role}
          </span>
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-card p-6 sm:p-8">
        <h2 className="text-lg font-medium text-light">Change password</h2>
        <p className="mb-6 mt-1 text-sm text-muted">
          You&apos;ll stay logged in here. Every other device will be logged out.
        </p>

        <FormAlert>{formError}</FormAlert>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
          {/* lets password managers link the new password to this account */}
          <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
          <TextInput
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={handleChange}
            error={errors.currentPassword}
          />
          <div className="grid gap-x-3 sm:grid-cols-2">
            <TextInput
              label="New password"
              name="newPassword"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={values.newPassword}
              onChange={handleChange}
              error={errors.newPassword}
            />
            <TextInput
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
            />
          </div>
          <div className="mt-2 flex justify-end">
            <Button type="submit" loading={changePassword.isPending}>
              Change password
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
