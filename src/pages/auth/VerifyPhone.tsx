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
  ArrowRight,
  CheckCircle2,
  Edit3,
  Loader2,
  MessageSquareText,
  Phone,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import OtpDigitInput from "@/components/auth/OtpDigitInput";
import {
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
} from "@/redux/services/authApi";
import { isValidIndianPhone } from "@/components/shop/types/address";
import { extractAuthError } from "@/components/auth/types/authSchema";

interface VerifyPhoneRouteState {
  phone?: string;
  otpAlreadySent?: boolean;
  returnTo?: string;
  notice?: string;
}

const RESEND_COOLDOWN_SECONDS = 45;

/** Strips spaces, symbols, and leading +91 / 0 when users paste a full Indian number */
function normalizeIndianPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  if (digits.length > 10 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

function maskIndianPhone(phone: string): string {
  if (phone.length !== 10) return `+91 ${phone}`;
  return `+91 ${phone.slice(0, 2)}••••${phone.slice(-4)}`;
}

const VerifyPhone = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const routeState = (location.state as VerifyPhoneRouteState | null) ?? null;
  const initialPhone = normalizeIndianPhone(
    routeState?.phone || searchParams.get("phone") || ""
  );
  const returnTo =
    routeState?.returnTo ||
    searchParams.get("redirect") ||
    "/shop/profile";

  const startOnOtpStep =
    Boolean(routeState?.otpAlreadySent) && isValidIndianPhone(initialPhone);

  const [step, setStep] = useState<"phone" | "otp" | "verified">(
    startOnOtpStep ? "otp" : "phone"
  );
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(
    startOnOtpStep ? RESEND_COOLDOWN_SECONDS : 0
  );
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(
    routeState?.notice || null
  );

  const [sendPhoneOtp, { isLoading: isSending }] = useSendPhoneOtpMutation();
  const [verifyPhoneOtp, { isLoading: isVerifying }] =
    useVerifyPhoneOtpMutation();

  // Resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Auto-redirect back after successful verification
  useEffect(() => {
    if (step !== "verified") return;
    const timer = setTimeout(() => {
      navigate(returnTo, {
        replace: true,
        state: {
          phoneVerified: true,
          verifiedPhone: phone,
          notice: "Mobile number verified ✓",
        },
      });
    }, 1500);
    return () => clearTimeout(timer);
  }, [step, navigate, returnTo, phone]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);

    if (!isValidIndianPhone(phone)) {
      setError("Enter a valid 10-digit Indian mobile number (starts with 6–9).");
      return;
    }

    try {
      await sendPhoneOtp({ phone: `+91${phone}` }).unwrap();
      setStep("otp");
      setOtp("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoNotice(`6-digit SMS code sent to ${maskIndianPhone(phone)}.`);

      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("phone", phone);
      setSearchParams(nextParams, { replace: true });
    } catch (err) {
      setError(
        extractAuthError(err, "Could not send SMS OTP right now. Please retry.")
      );
    }
  };

  const handleVerifyOtp = async (codeToVerify: string) => {
    setError(null);
    const cleanCode = codeToVerify.trim();

    if (cleanCode.length !== 6) {
      setError("Please enter all 6 digits of your SMS code.");
      return;
    }

    try {
      await verifyPhoneOtp({
        phone: `+91${phone}`,
        otp: cleanCode,
      }).unwrap();
      setStep("verified");
    } catch (err) {
      setError(
        extractAuthError(err, "Invalid or expired OTP. Please try again.")
      );
      setOtp("");
    }
  };

  const handleChangeNumber = () => {
    setStep("phone");
    setOtp("");
    setError(null);
    setInfoNotice(null);
  };

  return (
    <div className="w-full max-w-[440px] mx-auto px-2.5 py-4 sm:py-6 font-['Quicksand',sans-serif] text-[#3B1E26]">
      <div className="relative w-full overflow-hidden rounded-[2rem] sm:rounded-[2.25rem] border border-[#E3ACBF] bg-[#FFF6F9]/95 shadow-[0_24px_60px_rgba(116,32,62,0.22)] ring-1 ring-white/80 backdrop-blur-xl">
        {/* Top Berry-Rose Couture Accent Ribbon */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#7D2444] via-[#B8436A] to-[#E07A9E]"
        />

        <div className="p-5 sm:p-8">
          {/* Step Progress Indicator */}
          {step !== "verified" && (
            <div className="mb-5 grid grid-cols-2 rounded-full border border-[#E6B5C6] bg-[#F8DCE6]/85 p-1 shadow-inner text-center">
              <span
                className={`rounded-full py-1.5 text-[11px] font-bold tracking-wide transition-all ${
                  step === "phone"
                    ? "bg-[#46212C] text-[#FFF5F8] shadow-sm"
                    : "text-[#8C5B6A]"
                }`}
              >
                1. Mobile Number
              </span>
              <span
                className={`rounded-full py-1.5 text-[11px] font-bold tracking-wide transition-all ${
                  step === "otp"
                    ? "bg-[#46212C] text-[#FFF5F8] shadow-sm"
                    : "text-[#8C5B6A]"
                }`}
              >
                2. Enter SMS OTP
              </span>
            </div>
          )}

          {/* Header */}
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 size-12 rounded-2xl border border-[#E5AEC0] bg-gradient-to-br from-[#FCE5EE] to-[#F3C8D8] flex items-center justify-center shadow-xs">
              {step === "verified" ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              ) : step === "otp" ? (
                <MessageSquareText className="h-5 w-5 text-[#9E3558]" />
              ) : (
                <Smartphone className="h-5 w-5 text-[#9E3558]" />
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-[1.85rem] font-semibold tracking-tight text-[#3B1E26]">
              {step === "verified"
                ? "Mobile Verified!"
                : step === "otp"
                ? "Enter SMS Code"
                : "Verify Mobile Number"}
            </h1>

            <p className="mt-1 text-xs sm:text-sm font-medium text-[#75505B]">
              {step === "verified"
                ? "Your mobile number is now linked & verified."
                : step === "otp"
                ? "Type the 6-digit OTP we just texted to your phone"
                : "Quick SMS verification for COD orders & delivery OTPs"}
            </p>
          </div>

          {/* Alerts */}
          {infoNotice && !error && step !== "verified" && (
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

          {/* ==================== STEP 1: ENTER MOBILE NUMBER ==================== */}
          {step === "phone" && (
            <form onSubmit={handleSendOtp} noValidate className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="mobile-number"
                  className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
                >
                  Indian Mobile Number
                </Label>
                <div className="flex items-center gap-2">
                  <div className="flex h-11 shrink-0 items-center gap-1.5 rounded-2xl border border-[#E3B0C1] bg-[#FAE8EF]/80 px-3 text-xs sm:text-sm font-bold text-[#46212C]">
                    <span aria-hidden="true">🇮🇳</span>
                    <span>+91</span>
                  </div>

                  <div className="group relative flex-1 min-w-0">
                    <Phone
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
                    />
                    <Input
                      id="mobile-number"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      disabled={isSending}
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => {
                        setPhone(normalizeIndianPhone(e.target.value));
                        if (error) setError(null);
                      }}
                      className={`h-11 rounded-2xl border bg-white/95 pl-10 pr-9 text-sm font-bold tracking-wider tabular-nums text-[#3B1E26] placeholder:font-medium placeholder:tracking-normal placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                        error
                          ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                          : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                      }`}
                    />
                    {isValidIndianPhone(phone) && (
                      <CheckCircle2
                        aria-label="Valid mobile format"
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Reassurance Pills */}
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/60 px-3 py-2 text-[11px] font-semibold text-[#5C3942]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#B54368] shrink-0" />
                  <span>Unlocks COD Pay</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/60 px-3 py-2 text-[11px] font-semibold text-[#5C3942]">
                  <Truck className="h-3.5 w-3.5 text-[#B54368] shrink-0" />
                  <span>Live Delivery Alerts</span>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSending || !isValidIndianPhone(phone)}
                className="group h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-55 cursor-pointer"
              >
                {isSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending SMS OTP...
                  </>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Send Verification OTP
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                )}
              </Button>
            </form>
          )}

          {/* ==================== STEP 2: ENTER 6-DIGIT OTP ==================== */}
          {step === "otp" && (
            <div className="space-y-4">
              {/* Target Mobile Summary Pill */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#EBC1CF] bg-white/90 px-3.5 py-2.5">
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-[#8C5B6A]">
                    SMS Sent To
                  </span>
                  <span className="block text-xs sm:text-sm font-extrabold text-[#3B1E26] tabular-nums">
                    {maskIndianPhone(phone)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleChangeNumber}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FAE8EF] hover:bg-[#F3CAD8] px-3 py-1 text-[11px] font-bold text-[#9E385A] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Edit3 className="h-3 w-3" />
                  Change
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVerifyOtp(otp);
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <p className="text-center text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                    6-Digit Verification Code
                  </p>
                  <OtpDigitInput
                    value={otp}
                    disabled={isVerifying}
                    hasError={Boolean(error)}
                    onChange={(next) => {
                      setOtp(next);
                      if (error) setError(null);
                    }}
                    onComplete={(fullCode) => handleVerifyOtp(fullCode)}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isVerifying || otp.length !== 6}
                  className="h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-55 cursor-pointer"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying OTP...
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      Verify Mobile Number
                    </span>
                  )}
                </Button>
              </form>

              {/* Resend Countdown */}
              <div className="flex items-center justify-between gap-2 text-xs pt-1">
                <span className="text-[#75505B] font-medium">
                  Didn&apos;t get the SMS?
                </span>
                {cooldown > 0 ? (
                  <span className="font-bold text-[#8C5B6A] tabular-nums">
                    Resend in {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => handleSendOtp()}
                    className="inline-flex items-center gap-1 font-extrabold text-[#A63A5F] hover:text-[#46212C] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isSending ? "animate-spin" : ""}`}
                    />
                    {isSending ? "Sending..." : "Resend OTP"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ==================== STEP 3: VERIFIED SUCCESS ==================== */}
          {step === "verified" && (
            <div className="py-2 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800 tabular-nums">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                +91 {phone} verified ✓
              </div>
              <p className="text-xs text-[#75505B]">
                Taking you back automatically...
              </p>
              <Link
                to={returnTo}
                replace
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-xs sm:text-sm font-bold text-white shadow-md"
              >
                Continue Now
              </Link>
            </div>
          )}

          {/* Footer Back Link */}
          {step !== "verified" && (
            <div className="mt-5 border-t border-dashed border-[#E3B0C1] pt-4 text-center">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#75505B] hover:text-[#3B1E26] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Go back
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyPhone;