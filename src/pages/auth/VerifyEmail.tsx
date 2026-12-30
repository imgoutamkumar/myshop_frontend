import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import OtpDigitInput from "@/components/auth/OtpDigitInput";
import {
  useResendEmailOtpMutation,
  useVerifyEmailOtpMutation,
} from "@/redux/services/authApi";
import { extractAuthError, maskEmail } from "@/components/auth/types/authSchema";

interface VerifyEmailRouteState {
  email?: string;
  from?: "register" | "login";
  notice?: string;
}

const RESEND_COOLDOWN_SECONDS = 45;

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const routeState = (location.state as VerifyEmailRouteState | null) ?? null;
  const initialEmail =
    routeState?.email?.trim() || searchParams.get("email")?.trim() || "";

  const [email, setEmail] = useState(initialEmail);
  const [editingEmail, setEditingEmail] = useState(!initialEmail);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(
    initialEmail ? RESEND_COOLDOWN_SECONDS : 0
  );
  const [error, setError] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(
    routeState?.notice ||
      (routeState?.from === "login"
        ? "Your Gmail isn't verified yet. We just sent a fresh 6-digit OTP."
        : initialEmail
        ? "We sent a 6-digit verification code to your inbox."
        : null)
  );
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  const [verifyEmailOtp, { isLoading: isVerifying }] =
    useVerifyEmailOtpMutation();
  const [resendEmailOtp, { isLoading: isResending }] =
    useResendEmailOtpMutation();

  // Resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Auto-redirect to Login right after verification succeeds
  useEffect(() => {
    if (!verifiedSuccess) return;
    const t = setTimeout(() => {
      navigate("/auth/login", {
        replace: true,
        state: {
          verifiedEmail: email,
          notice: "Gmail verified! Sign in with your password to continue.",
        },
      });
    }, 1500);
    return () => clearTimeout(t);
  }, [verifiedSuccess, navigate, email]);

  const submitOtp = async (codeToVerify: string) => {
    const cleanEmail = email.trim();
    const cleanCode = codeToVerify.trim();

    setError(null);
    if (!cleanEmail) {
      setError("Please enter the email address you registered with.");
      setEditingEmail(true);
      return;
    }
    if (cleanCode.length !== 6) {
      setError("Enter all 6 digits of your verification OTP.");
      return;
    }

    try {
      await verifyEmailOtp({ email: cleanEmail, otp: cleanCode }).unwrap();
      setVerifiedSuccess(true);
    } catch (err) {
      setError(
        extractAuthError(err, "Invalid or expired OTP. Please try again.")
      );
      setOtp("");
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim();
    setError(null);
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Enter a valid Gmail/email address first.");
      setEditingEmail(true);
      return;
    }

    try {
      await resendEmailOtp({ email: cleanEmail }).unwrap();
      setEditingEmail(false);
      setSearchParams({ email: cleanEmail }, { replace: true });
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setOtp("");
      setInfoBanner(`A fresh 6-digit OTP was sent to ${maskEmail(cleanEmail)}.`);
    } catch (err) {
      setError(
        extractAuthError(err, "Could not resend OTP right now. Try again.")
      );
    }
  };

  const isGmail = email.toLowerCase().endsWith("@gmail.com");

  return (
    <div className="w-full max-w-[440px] mx-auto font-['Quicksand',sans-serif] text-[#3E2329]">
      <div className="overflow-hidden rounded-3xl sm:rounded-[2rem] border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-xl shadow-[0_22px_54px_rgba(130,36,70,0.2)]">
        {/* Plum-Berry Header */}
        <div className="bg-gradient-to-br from-[#461D2C] via-[#842B4B] to-[#C8557A] px-5 py-5 text-center text-white space-y-1.5">
          <div className="mx-auto size-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shadow-sm">
            {verifiedSuccess ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-300" />
            ) : (
              <MailCheck className="w-6 h-6 text-[#FFE6EE]" />
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-semibold">
            {verifiedSuccess ? "Email Verified!" : "Verify Your Email"}
          </h1>
          <p className="text-[11px] sm:text-xs text-[#FFE6EE]/90">
            {verifiedSuccess
              ? "Redirecting you to Sign In..."
              : "Check your inbox (and Spam/Promotions) for your 6-digit OTP"}
          </p>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4">
          {verifiedSuccess ? (
            <div className="py-4 text-center space-y-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                {email} verified ✓
              </div>
              <p className="text-xs text-[#6E4D55]">
                Taking you straight to the login page...
              </p>
              <Link
                to="/auth/login"
                state={{
                  verifiedEmail: email,
                  notice: "Gmail verified! Sign in to continue.",
                }}
                className="inline-flex items-center justify-center w-full h-11 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md"
              >
                Continue to Sign In
              </Link>
            </div>
          ) : (
            <>
              {/* Context Banner */}
              {infoBanner && !error && (
                <div className="rounded-xl border border-[#DF9FB5] bg-[#FAE8EF]/85 px-3 py-2 text-xs font-semibold text-[#6E2A44] text-center">
                  {infoBanner}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#DC819E] bg-[#FCE2EB] px-3 py-2 text-xs font-semibold text-[#962247]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B8305B]" />
                  <span>{error}</span>
                </div>
              )}

              {/* Target Email Display or Inline Change */}
              {editingEmail ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="verify-email-input"
                    className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
                  >
                    Email Address
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="verify-email-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="flex-1 min-w-0 h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-semibold text-[#3E2329] focus:outline-none focus:border-[#C8557A]"
                    />
                    <button
                      type="button"
                      disabled={isResending}
                      onClick={handleResend}
                      className="shrink-0 px-4 h-10 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      Send OTP
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EBC1CF] bg-white/90 px-3 py-2">
                  <div className="min-w-0">
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-[#8C5B6A]">
                      OTP Sent To
                    </span>
                    <span className="block text-xs sm:text-sm font-bold text-[#3E2329] truncate">
                      {maskEmail(email)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isGmail && (
                      <a
                        href="https://mail.google.com"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAE8EF] hover:bg-[#F3CAD8] text-[10px] font-bold text-[#9E385A] transition-colors"
                      >
                        Open Gmail
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingEmail(true)}
                      className="text-[11px] font-bold text-[#754E59] hover:text-[#3E2329] underline cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}

              {/* 6-Digit OTP Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitOtp(otp);
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <p className="text-center text-[11px] font-bold uppercase tracking-wider text-[#6E4450]">
                    Enter 6-Digit Code
                  </p>
                  <OtpDigitInput
                    value={otp}
                    disabled={isVerifying}
                    hasError={Boolean(error)}
                    onChange={(val) => {
                      setOtp(val);
                      if (error) setError(null);
                    }}
                    onComplete={(fullCode) => submitOtp(fullCode)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isVerifying || otp.length !== 6}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] disabled:opacity-55 text-white text-xs sm:text-sm font-bold tracking-wide shadow-[0_10px_24px_rgba(182,66,104,0.38)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying OTP...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Verify & Continue to Login
                    </>
                  )}
                </button>
              </form>

              {/* Resend OTP Row */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#E5B3C3] text-xs">
                <Link
                  to="/auth/login"
                  className="inline-flex items-center gap-1 font-bold text-[#6E4D55] hover:text-[#3E2329]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Login
                </Link>

                {cooldown > 0 ? (
                  <span className="font-semibold text-[#8C6570] tabular-nums">
                    Resend in {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isResending}
                    onClick={handleResend}
                    className="inline-flex items-center gap-1 font-extrabold text-[#A63A5F] hover:text-[#46242E] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}`}
                    />
                    {isResending ? "Sending..." : "Resend OTP"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;