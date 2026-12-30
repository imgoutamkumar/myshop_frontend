import * as z from "zod";

export const registerSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters"),
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        "Only letters, numbers, dots, underscores & hyphens"
      ),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || /^[6-9]\d{9}$/.test(v), {
        message: "Enter a valid 10-digit Indian mobile number",
      }),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;

export interface ApiErrorShape {
  status?: number;
  data?: {
    code?: string;
    error?: string;
    message?: string;
    email_verified?: boolean;
    requires_verification?: boolean;
  };
}

/** Detects whether a login failure means the user's email/Gmail is not verified yet */
export function isUnverifiedEmailError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const apiErr = err as ApiErrorShape;
  const code = apiErr.data?.code?.toUpperCase() ?? "";
  const msg = (
    apiErr.data?.message ||
    apiErr.data?.error ||
    ""
  ).toLowerCase();

  return (
    apiErr.data?.email_verified === false ||
    apiErr.data?.requires_verification === true ||
    code === "EMAIL_NOT_VERIFIED" ||
    (apiErr.status === 403 && msg.includes("verif")) ||
    msg.includes("email not verified") ||
    msg.includes("verify your email")
  );
}

export function extractAuthError(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as ApiErrorShape).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0] ?? "*"}*@${domain}`;
  return `${local.slice(0, 2)}${"•".repeat(Math.min(local.length - 2, 5))}${local.slice(-1)}@${domain}`;
}