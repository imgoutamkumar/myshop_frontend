import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import OtpDigitInput from "@/components/auth/OtpDigitInput";
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from "@/redux/services/authApi";
import { extractAuthError, maskEmail } from "@/components/auth/types/authSchema";

type ResetStep = "email" | "otp" | "password" | "done";

interface ForgotRouteState {
  email?: string;
}

const RESEND_COOLDOWN_SECONDS = 45;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function isOtpRejection(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("otp") ||
    lower.includes("code") ||
    lower.includes("expired") ||
    lower.includes("invalid token")
  );
}

const ForgotPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as ForgotRouteState | null) ?? null;

  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState(routeState?.email?.trim() ?? "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const [forgotPassword, { isLoading: isSendingOtp }] =
    useForgotPasswordMutation();
  const [resetPassword, { isLoading: isResetting }] =
    useResetPasswordMutation();

  const strength = getPasswordStrength(newPassword);
  const isGmail = email.trim().toLowerCase().endsWith("@gmail.com");

  // Resend timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Auto-redirect to Login after successful password reset
  useEffect(() => {
    if (step !== "done") return;
    const timer = setTimeout(() => {
      navigate("/auth/login", {
        replace: true,
        state: {
          verifiedEmail: email.trim(),
          notice: "Password reset! Sign in with your new password.",
        },
      });
    }, 1600);
    return () => clearTimeout(timer);
  }, [step, navigate, email]);

  // STEP 1: Send 6-digit OTP to Gmail
  const handleSendResetOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const cleanEmail = email.trim();

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError("Enter a valid Gmail / email address.");
      return;
    }

    try {
      await forgotPassword({ email: cleanEmail }).unwrap();
      setEmail(cleanEmail);
      setOtp("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setStep("otp");
      setInfoNotice(`6-digit reset OTP sent to ${maskEmail(cleanEmail)}.`);
    } catch (err) {
      setError(
        extractAuthError(
          err,
          "Could not send reset OTP. Check your email and try again."
        )
      );
    }
  };

  // STEP 2: Proceed from 6-digit OTP to New Password
  const handleContinueFromOtp = (code: string) => {
    setError(null);
    if (code.trim().length !== 6) {
      setError("Enter all 6 digits from your Gmail inbox.");
      return;
    }
    setInfoNotice(null);
    setStep("password");
  };

  // STEP 3: Submit email + OTP + new password to Go backend
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        new_password: newPassword,
      }).unwrap();
      setStep("done");
    } catch (err) {
      const msg = extractAuthError(
        err,
        "Unable to reset password. Please try again."
      );
      if (isOtpRejection(msg)) {
        setStep("otp");
        setOtp("");
        setInfoNotice(null);
      }
      setError(msg);
    }
  };

  const stepIndex = step === "email" ? 1 : step === "otp" ? 2 : 3;

  return (
    <div className="w-full max-w-[440px] mx-auto px-2.5 py-4 sm:py-6 font-['Quicksand',sans-serif] text-[#3B1E26]">
      <div className="relative w-full overflow-hidden rounded-[2rem] sm:rounded-[2.25rem] border border-[#E3ACBF] bg-[#FFF6F9]/95 shadow-[0_24px_60px_rgba(116,32,62,0.22)] ring-1 ring-white/80 backdrop-blur-xl">
        {/* Top Berry-Rose Couture Accent Ribbon */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#7D2444] via-[#B8436A] to-[#E07A9E]"
        />

        <div className="p-5 sm:p-8">
          {/* 3-Step Compact Progress Pill */}
          {step !== "done" && (
            <div className="mb-5 grid grid-cols-3 rounded-full border border-[#E6B5C6] bg-[#F8DCE6]/85 p-1 shadow-inner text-center">
              {[
                { num: 1, label: "1. Gmail" },
                { num: 2, label: "2. OTP" },
                { num: 3, label: "3. Password" },
              ].map((s) => (
                <span
                  key={s.num}
                  className={`rounded-full py-1.5 text-[10px] sm:text-[11px] font-bold tracking-wide transition-all ${
                    stepIndex === s.num
                      ? "bg-[#46212C] text-[#FFF5F8] shadow-sm"
                      : stepIndex > s.num
                      ? "text-[#9E3558]"
                      : "text-[#8C5B6A]"
                  }`}
                >
                  {s.label}
                </span>
              ))}
            </div>
          )}

          {/* Header */}
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 size-12 rounded-2xl border border-[#E5AEC0] bg-gradient-to-br from-[#FCE5EE] to-[#F3C8D8] flex items-center justify-center shadow-xs">
              {step === "done" ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              ) : step === "otp" ? (
                <MailCheck className="h-5 w-5 text-[#9E3558]" />
              ) : step === "password" ? (
                <Lock className="h-5 w-5 text-[#9E3558]" />
              ) : (
                <KeyRound className="h-5 w-5 text-[#9E3558]" />
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-[1.85rem] font-semibold tracking-tight text-[#3B1E26]">
              {step === "done"
                ? "Password Updated!"
                : step === "otp"
                ? "Check Your Gmail"
                : step === "password"
                ? "Set New Password"
                : "Forgot Password?"}
            </h1>

            <p className="mt-1 text-xs sm:text-sm font-medium text-[#75505B]">
              {step === "done"
                ? "You can now sign in with your new password."
                : step === "otp"
                ? "Enter the 6-digit code sent to your inbox (check Spam too)"
                : step === "password"
                ? "Choose a strong new password for your account"
                : "Enter your registered Gmail and we’ll send a 6-digit OTP"}
            </p>
          </div>

          {/* Info & Error Alerts */}
          {infoNotice && !error && step !== "done" && (
            <div className="mb-4 rounded-2xl border border-[#DF9FB5] bg-[#FAE8EF]/85 px-3.5 py-2.5 text-center text-xs font-semibold text-[#6E2A44]">
              {infoNotice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2.5 rounded-2xl border border-[#DC819E] bg-[#FCE2EB] px-3.5 py-2.5 text-xs font-semibold text-[#962247]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#B8305B]" />
              <span>{error}</span>
            </div>
          )}

          {/* ==================== STEP 1: ENTER GMAIL ==================== */}
          {step === "email" && (
            <form onSubmit={handleSendResetOtp} noValidate className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="forgot-email"
                  className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
                >
                  Registered Email / Gmail
                </Label>
                <div className="group relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                  />
                  <Input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    disabled={isSendingOtp}
                    placeholder="you@gmail.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    className={`h-11 rounded-2xl border bg-white/95 pl-10 pr-4 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                      error
                        ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                        : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                    }`}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSendingOtp || !email.trim()}
                className="group h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-55 cursor-pointer"
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending Gmail OTP...
                  </>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Send Reset OTP
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                )}
              </Button>
            </form>
          )}

          {/* ==================== STEP 2: ENTER 6-DIGIT GMAIL OTP ==================== */}
          {step === "otp" && (
            <div className="space-y-4">
              {/* Target Gmail Pill */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#EBC1CF] bg-white/90 px-3.5 py-2.5">
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[#8C5B6A]">
                    OTP Sent To
                  </span>
                  <span className="block text-xs sm:text-sm font-bold text-[#3B1E26] truncate">
                    {maskEmail(email)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isGmail && (
                    <a
                      href="https://mail.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#FAE8EF] hover:bg-[#F3CAD8] px-2.5 py-1 text-[10px] font-bold text-[#9E385A] transition-colors"
                    >
                      Open Gmail
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setError(null);
                      setInfoNotice(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#75505B] hover:text-[#3B1E26] cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit
                  </button>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleContinueFromOtp(otp);
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <p className="text-center text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                    Enter 6-Digit Code
                  </p>
                  <OtpDigitInput
                    value={otp}
                    hasError={Boolean(error)}
                    onChange={(next) => {
                      setOtp(next);
                      if (error) setError(null);
                    }}
                    onComplete={(fullCode) => handleContinueFromOtp(fullCode)}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={otp.length !== 6}
                  className="group h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-55 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    Continue to New Password
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Button>
              </form>

              {/* Resend OTP Row */}
              <div className="flex items-center justify-between gap-2 text-xs pt-1">
                <span className="text-[#75505B] font-medium">
                  Didn&apos;t receive the email?
                </span>
                {cooldown > 0 ? (
                  <span className="font-bold text-[#8C5B6A] tabular-nums">
                    Resend in {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isSendingOtp}
                    onClick={() => handleSendResetOtp()}
                    className="inline-flex items-center gap-1 font-extrabold text-[#A63A5F] hover:text-[#46212C] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        isSendingOtp ? "animate-spin" : ""
                      }`}
                    />
                    {isSendingOtp ? "Sending..." : "Resend OTP"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ==================== STEP 3: NEW PASSWORD ==================== */}
          {step === "password" && (
            <form onSubmit={handleResetSubmit} noValidate className="space-y-3.5">
              {/* Confirmed OTP Mini Strip */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/65 px-3 py-2 text-xs">
                <span className="font-semibold text-[#5C3942] truncate">
                  Resetting for <strong className="text-[#3B1E26]">{maskEmail(email)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStep("otp");
                    setError(null);
                  }}
                  className="shrink-0 text-[11px] font-bold text-[#9E3558] hover:underline cursor-pointer"
                >
                  Edit OTP
                </button>
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="reset-new-password"
                  className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
                >
                  New Password
                </Label>
                <div className="group relative">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                  />
                  <Input
                    id="reset-new-password"
                    type={showNewPw ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isResetting}
                    placeholder="Min. 6 characters"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    className="h-11 rounded-2xl border border-[#E3B0C1] bg-white/95 pl-10 pr-10 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-2 focus-visible:ring-[#B8436A]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#966876] hover:bg-[#FAE1EA] hover:text-[#46212C] cursor-pointer"
                  >
                    {showNewPw ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span className="sr-only">Toggle new password visibility</span>
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="reset-confirm-password"
                  className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
                >
                  Confirm New Password
                </Label>
                <div className="group relative">
                  <ShieldCheck
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                  />
                  <Input
                    id="reset-confirm-password"
                    type={showConfirmPw ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isResetting}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    className="h-11 rounded-2xl border border-[#E3B0C1] bg-white/95 pl-10 pr-10 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-2 focus-visible:ring-[#B8436A]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#966876] hover:bg-[#FAE1EA] hover:text-[#46212C] cursor-pointer"
                  >
                    {showConfirmPw ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span className="sr-only">
                      Toggle confirm password visibility
                    </span>
                  </button>
                </div>
              </div>

              {/* Password Strength Meter */}
              {newPassword && (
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

              <Button
                type="submit"
                disabled={isResetting || !newPassword || !confirmPassword}
                className="mt-1 h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-55 cursor-pointer"
              >
                {isResetting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    Reset Password
                  </span>
                )}
              </Button>
            </form>
          )}

          {/* ==================== STEP 4: SUCCESS ==================== */}
          {step === "done" && (
            <div className="py-2 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Password updated successfully ✓
              </div>
              <p className="text-xs text-[#75505B]">
                Redirecting you to Sign In...
              </p>
              <Link
                to="/auth/login"
                replace
                state={{
                  verifiedEmail: email.trim(),
                  notice: "Password reset! Sign in with your new password.",
                }}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-xs sm:text-sm font-bold text-white shadow-md"
              >
                Go to Sign In
              </Link>
            </div>
          )}

          {/* Footer Back to Login */}
          {step !== "done" && (
            <div className="mt-5 border-t border-dashed border-[#E3B0C1] pt-4 text-center">
              <Link
                to="/auth/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#75505B] hover:text-[#3B1E26]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;