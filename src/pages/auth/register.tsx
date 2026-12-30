import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  AlertCircle,
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRegisterMutation } from "@/redux/services/authApi";

const genderOptions = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "others", label: "Others" },
] as const;

const registerFormSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "At least 3 characters")
      .regex(/^[a-zA-Z0-9._-]+$/, "Letters, numbers, . _ - only"),
    fullname: z.string().trim().min(2, "Full name is required"),
    gender: z.string().min(1, "Please select a gender"),
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(6, "At least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

interface RegisterApiError {
  status?: number;
  data?: {
    code?: string;
    message?: string;
    error?: string;
    email_verified?: boolean;
    requires_verification?: boolean;
  };
}

function isUnverifiedAccountError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const apiErr = error as RegisterApiError;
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
    msg.includes("email not verified") ||
    msg.includes("verify your email")
  );
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const errData = (error as RegisterApiError).data;
    if (errData?.message) return errData.message;
    if (errData?.error) return errData.error;
  }
  return "Registration failed. Please check your details and try again.";
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  barColor: string;
} {
  if (!password) return { score: 0, label: "", barColor: "bg-[#F0CBD8]" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", barColor: "bg-[#D9536F]" };
  if (score === 2) return { score: 2, label: "Fair", barColor: "bg-[#E29A45]" };
  if (score === 3) return { score: 3, label: "Good", barColor: "bg-[#B8436A]" };
  return { score: 4, label: "Strong", barColor: "bg-emerald-500" };
}

const Register = () => {
  const navigate = useNavigate();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const [apiError, setApiError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: "onTouched",
    defaultValues: {
      username: "",
      fullname: "",
      gender: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const selectedGender = watch("gender");
  const passwordValue = watch("password");
  const strength = getPasswordStrength(passwordValue);

  const onRegisterFormSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    const cleanEmail = values.email.trim();

    try {
      await registerUser({
        username: values.username,
        fullname: values.fullname,
        gender: values.gender,
        email: cleanEmail,
        password: values.password,
      }).unwrap();

      form.reset();
      navigate(
        `/auth/verify-email?email=${encodeURIComponent(cleanEmail)}`,
        {
          replace: true,
          state: {
            email: cleanEmail,
            from: "register",
            notice:
              "Account created! Enter the 6-digit OTP sent to your Gmail.",
          },
        }
      );
    } catch (error) {
      if (isUnverifiedAccountError(error)) {
        navigate(
          `/auth/verify-email?email=${encodeURIComponent(cleanEmail)}`,
          {
            replace: true,
            state: {
              email: cleanEmail,
              from: "register",
              notice:
                "This Gmail is registered but unverified. Enter the 6-digit OTP to activate your account.",
            },
          }
        );
        return;
      }

      setApiError(getErrorMessage(error));
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[2rem] sm:rounded-[2.25rem] border border-[#E3ACBF] bg-[#FFF6F9]/95 shadow-[0_24px_60px_rgba(116,32,62,0.22)] ring-1 ring-white/80 backdrop-blur-xl">
      {/* Top Berry-Rose Couture Accent Ribbon */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#7D2444] via-[#B8436A] to-[#E07A9E]"
      />

      <div className="p-5 sm:p-8">
        {/* Segmented Auth Mode Switcher */}
        <div className="mb-5 grid grid-cols-2 rounded-full border border-[#E6B5C6] bg-[#F8DCE6]/85 p-1 shadow-inner">
          <Link
            to="/auth/login"
            className="flex items-center justify-center rounded-full py-2 text-xs font-semibold tracking-wide text-[#754A57] transition-colors hover:text-[#3E2329]"
          >
            Sign In
          </Link>
          <span className="flex items-center justify-center rounded-full bg-[#46212C] py-2 text-xs font-bold tracking-wide text-[#FFF5F8] shadow-sm">
            Create Account
          </span>
        </div>

        {/* Header */}
        <div className="mb-5 flex flex-col items-center text-center">
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#E5AEC0] bg-[#FAE1EA] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3558]">
            <Sparkles className="h-3 w-3 text-[#C8557A]" />
            Join The Atelier
          </div>
          <h1 className="font-serif text-2xl sm:text-[2rem] font-semibold tracking-tight text-[#3B1E26]">
            Create Your Account
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#75505B]">
            Verify your Gmail with a quick 6-digit OTP to get started
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onRegisterFormSubmit)}
          noValidate
          className="flex flex-col gap-3.5 sm:gap-4"
        >
          {apiError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border border-[#DC819E] bg-[#FCE2EB] px-3.5 py-2.5 text-xs font-semibold text-[#962247] shadow-xs sm:text-sm"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#B8305B]" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Username & Full Name */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="username"
                className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
              >
                Username
              </Label>
              <div className="group relative">
                <AtSign
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                />
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  disabled={isLoading}
                  aria-invalid={!!errors.username}
                  placeholder="cozy_handle"
                  className={`h-11 rounded-2xl border bg-white/90 pl-10 pr-3.5 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                    errors.username
                      ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                      : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                  }`}
                  {...register("username")}
                />
              </div>
              {errors.username && (
                <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                  {errors.username.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="fullname"
                className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
              >
                Full Name
              </Label>
              <div className="group relative">
                <User
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                />
                <Input
                  id="fullname"
                  type="text"
                  autoComplete="name"
                  disabled={isLoading}
                  aria-invalid={!!errors.fullname}
                  placeholder="Your full name"
                  className={`h-11 rounded-2xl border bg-white/90 pl-10 pr-3.5 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                    errors.fullname
                      ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                      : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                  }`}
                  {...register("fullname")}
                />
              </div>
              {errors.fullname && (
                <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                  {errors.fullname.message}
                </span>
              )}
            </div>
          </div>

          {/* Email / Gmail */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="email"
              className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Email / Gmail Address
            </Label>
            <div className="group relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
              />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                disabled={isLoading}
                aria-invalid={!!errors.email}
                placeholder="you@gmail.com"
                className={`h-11 rounded-2xl border bg-white/90 pl-10 pr-4 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                  errors.email
                    ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                    : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                }`}
                {...register("email")}
              />
            </div>
            {errors.email ? (
              <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                {errors.email.message}
              </span>
            ) : (
              <span className="ml-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#8C5B6A]">
                <MailCheck className="h-3 w-3 text-[#B54368]" />
                We&apos;ll send a 6-digit verification OTP to this inbox
              </span>
            )}
          </div>

          {/* Gender Tactile Pill Selector */}
          <div className="flex flex-col gap-1.5">
            <span className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
              Gender
            </span>
            <input type="hidden" {...register("gender")} />
            <div
              role="radiogroup"
              aria-label="Gender"
              className="grid grid-cols-3 gap-2.5"
            >
              {genderOptions.map((option) => {
                const isActive = selectedGender === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    disabled={isLoading}
                    onClick={() =>
                      setValue("gender", option.value, {
                        shouldValidate: true,
                        shouldTouch: true,
                      })
                    }
                    className={`h-10 rounded-full border text-xs font-bold tracking-wide transition-all cursor-pointer ${
                      isActive
                        ? "border-[#B8436A] bg-[#B8436A] text-white shadow-[0_6px_16px_rgba(184,67,106,0.35)]"
                        : "border-[#E3B0C1] bg-white/90 text-[#6E4450] hover:border-[#C8557A] hover:bg-[#FAE1EA]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {errors.gender && (
              <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                {errors.gender.message}
              </span>
            )}
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="password"
                className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
              >
                Password
              </Label>
              <div className="group relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  disabled={isLoading}
                  aria-invalid={!!errors.password}
                  placeholder="Min. 6 chars"
                  className={`h-11 rounded-2xl border bg-white/90 pl-10 pr-10 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                    errors.password
                      ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                      : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                  }`}
                  {...register("password")}
                />
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#966876] transition-colors hover:bg-[#FAE1EA] hover:text-[#46212C] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span className="sr-only">Toggle password visibility</span>
                </button>
              </div>
              {errors.password && (
                <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                  {errors.password.message}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="confirmPassword"
                className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
              >
                Confirm
              </Label>
              <div className="group relative">
                <ShieldCheck
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  disabled={isLoading}
                  aria-invalid={!!errors.confirmPassword}
                  placeholder="Re-enter password"
                  className={`h-11 rounded-2xl border bg-white/90 pl-10 pr-10 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                    errors.confirmPassword
                      ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                      : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                  }`}
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#966876] transition-colors hover:bg-[#FAE1EA] hover:text-[#46212C] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span className="sr-only">
                    Toggle confirm password visibility
                  </span>
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>
          </div>

          {/* Live Password Strength Meter */}
          {passwordValue && (
            <div className="space-y-1.5 px-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      strength.score >= level
                        ? strength.barColor
                        : "bg-[#F0CBD8]"
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] font-semibold text-[#75505B]">
                Password strength:{" "}
                <span className="text-[#3B1E26]">{strength.label}</span>
              </p>
            </div>
          )}

          {/* Primary CTA */}
          <Button
            type="submit"
            disabled={isLoading}
            className="group mt-1.5 h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(162,48,86,0.5)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending Verification OTP...
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                Create Account &amp; Verify Email
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            )}
          </Button>
        </form>

        {/* Stitched Divider + Footer Link */}
        <div className="mt-5 border-t border-dashed border-[#E3B0C1] pt-4 text-center">
          <p className="text-xs sm:text-sm font-medium text-[#75505B]">
            Already have an account?{" "}
            <Link
              to="/auth/login"
              className="font-bold text-[#A63A5F] transition-colors hover:text-[#782240] hover:underline"
            >
              Sign in ♡
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;