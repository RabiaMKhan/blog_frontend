import { z } from "zod";
import type {
  LoginFormErrors,
  LoginFormValues,
  RegisterFormErrors,
  RegisterFormValues,
  SendCodeFormErrors,
  SendCodeFormValues,
} from "./types";

// Limits match blog_backend's Joi rules, so the API doesn't reject what the form accepts
const PASSWORD_MIN_LENGTH = 8;
// bcrypt ignores everything after 72 bytes, so the backend caps passwords there
const PASSWORD_MAX_LENGTH = 72;
const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 30;
export const OTP_LENGTH = 6;
export const TITLE_MAX_LENGTH = 150;
export const EXCERPT_MAX_LENGTH = 300;
export const COMMENT_MAX_LENGTH = 1000;
export const MAX_TAGS = 10;
export const TAG_MIN_LENGTH = 2;
export const TAG_MAX_LENGTH = 30;

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .pipe(z.email("Enter a valid email address"));

const newPasswordSchema = z
  .string()
  .min(1, "Password is required")
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`);

const nameSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    // kept short: the name fields sit side by side, so a long message would wrap
    .min(NAME_MIN_LENGTH, `Use at least ${NAME_MIN_LENGTH} letters`)
    .max(NAME_MAX_LENGTH, `Use at most ${NAME_MAX_LENGTH} letters`);

const otpSchema = z
  .string()
  .min(1, "Enter the verification code")
  .length(OTP_LENGTH, `Enter all ${OTP_LENGTH} digits of the code`)
  .regex(/^\d+$/, "The code can only contain numbers");

export const loginSchema = z.object({
  email: emailSchema,
  // no minimum here - the backend lets accounts made before the 8-character rule log in
  password: z.string().min(1, "Password is required").max(PASSWORD_MAX_LENGTH, "Password is too long"),
});

export const registerSchema = z.object({
  firstName: nameSchema("First name"),
  lastName: nameSchema("Last name"),
  email: emailSchema,
  password: newPasswordSchema,
});

export const sendCodeSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    otp: otpSchema,
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "New password must be different from the current one",
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });

export const tagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(TAG_MIN_LENGTH, `A tag needs at least ${TAG_MIN_LENGTH} characters`)
  .max(TAG_MAX_LENGTH, `A tag can have at most ${TAG_MAX_LENGTH} characters`)
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} -]*$/u, "Tags can use letters, numbers, spaces and hyphens");

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .min(3, "Title must be at least 3 characters")
    .max(TITLE_MAX_LENGTH, `Title must be at most ${TITLE_MAX_LENGTH} characters`),
  content: z
    .string()
    .trim()
    .min(1, "Write something before saving")
    .min(10, "Your post must be at least 10 characters"),
  excerpt: z
    .string()
    .trim()
    .max(EXCERPT_MAX_LENGTH, `Summary must be at most ${EXCERPT_MAX_LENGTH} characters`),
  coverImg: z
    .string()
    .trim()
    .refine((v) => v === "" || isHttpUrl(v), "Enter a full image link starting with http:// or https://"),
  tags: z.array(tagSchema).max(MAX_TAGS, `Use at most ${MAX_TAGS} tags`),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Write a comment first")
    .max(COMMENT_MAX_LENGTH, `Comments can be at most ${COMMENT_MAX_LENGTH} characters`),
});

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// Returns the first error message for each invalid field, or {} when the values are valid.
export function getFieldErrors<T extends Record<string, unknown>>(
  schema: z.ZodType<unknown, T>,
  values: T,
): Partial<Record<keyof T, string>> {
  const result = schema.safeParse(values);
  if (result.success) return {};

  const errors: Partial<Record<keyof T, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof T;
    errors[field] ??= issue.message;
  }
  return errors;
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  return getFieldErrors(loginSchema, values);
}

export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  return getFieldErrors(registerSchema, values);
}

export function validateSendCodeForm(values: SendCodeFormValues): SendCodeFormErrors {
  return getFieldErrors(sendCodeSchema, values);
}

// Returns the error message, or undefined when the code is valid.
export function validateOtp(code: string): string | undefined {
  const result = otpSchema.safeParse(code);
  return result.success ? undefined : result.error.issues[0].message;
}
