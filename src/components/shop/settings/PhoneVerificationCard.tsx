import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  KeyRound,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { isValidIndianPhone } from "@/components/shop/types/address";

interface PhoneVerificationCardProps {
  initialPhone?: string;
  initialVerified?: boolean;
  onNotify: (message: string, tone?: "success" | "info") => void;
}

const RESEND_SECONDS = 30;

const PhoneVerificationCard = ({
  initialPhone = "",
  initialVerified = false,
  onNotify,
}: PhoneVerificationCardProps) => {
  const [phone, setPhone] = useState(initialPhone);
  const [isVerified, setIsVerified] = useState(initialVerified);
  const [isEditing, setIsEditing] = useState(!initialVerified);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPhone && !phone) {
      setPhone(initialPhone);
    }
  }, [initialPhone, phone]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = () => {
    setError(null);
    if (!isValidIndianPhone(phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    // Wire RTK Query: await sendPhoneOtp({ phone }).unwrap()
    setOtpSent(true);
    setCooldown(RESEND_SECONDS);
    onNotify("Demo OTP sent to +91 " + phone + " (enter any 4–6 digits).");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otpCode.trim().length < 4) {
      setError("Enter the 4–6 digit OTP sent to your phone.");
      return;
    }

    // Wire RTK Query: await verifyPhoneOtp({ phone, code: otpCode }).unwrap()
    setIsVerified(true);
    setIsEditing(false);
    setOtpSent(false);
    setOtpCode("");
    setCooldown(0);
    onNotify("Mobile number verified ✓");
  };

  const handleStartChange = () => {
    setIsEditing(true);
    setOtpSent(false);
    setOtpCode("");
    setError(null);
  };

  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-3">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
            <Phone className="w-4 h-4 text-[#B54368]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329] leading-tight">
              Phone Verification
            </h2>
            <p className="text-[11px] sm:text-xs text-[#754E59] truncate">
              Used for COD confirmation & delivery / pickup OTPs
            </p>
          </div>
        </div>

        {isVerified && !isEditing ? (
          <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100/90 border border-emerald-300 text-[10px] sm:text-[11px] font-bold text-emerald-800">
            <CheckCircle2 className="w-3 h-3" />
            Verified
          </span>
        ) : (
          <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100/90 border border-amber-300 text-[10px] sm:text-[11px] font-bold text-amber-800">
            <ShieldAlert className="w-3 h-3" />
            Unverified
          </span>
        )}
      </div>

      {/* Verified Summary View */}
      {isVerified && !isEditing ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FAE8EF]/70 border border-[#EBC1CF] px-3.5 py-2.5">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8C5B6A]">
              Verified Mobile
            </span>
            <span className="text-sm font-bold text-[#3E2329] tabular-nums">
              +91 {phone}
            </span>
          </div>
          <button
            type="button"
            onClick={handleStartChange}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E2ADC0] hover:bg-[#F8DCE6] text-[11px] font-bold text-[#5C3640] transition-colors cursor-pointer"
          >
            <Edit3 className="w-3 h-3 text-[#A63A5F]" />
            Change
          </button>
        </div>
      ) : (
        /* Interactive OTP Verification Flow */
        <form onSubmit={handleVerifyOtp} className="space-y-3">
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#FCE2EB] border border-[#DC819E] px-3 py-2 text-xs font-semibold text-[#962247]"
            >
              {error}
            </p>
          )}

          <div className="space-y-1">
            <label
              htmlFor="settings-phone"
              className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Mobile Number
            </label>
            <div className="flex items-center gap-2">
              <span className="h-10 px-3 rounded-xl bg-[#FAE8EF] border border-[#E2ADC0] flex items-center text-xs sm:text-sm font-bold text-[#5C3640] shrink-0">
                +91
              </span>
              <input
                id="settings-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                value={phone}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhone(digits);
                  if (otpSent) setOtpSent(false);
                  if (error) setError(null);
                }}
                className="flex-1 min-w-0 h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-sm font-semibold text-[#3E2329] tabular-nums placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              {!otpSent && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="shrink-0 h-10 px-4 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-xs font-bold transition-colors cursor-pointer"
                >
                  Send OTP
                </button>
              )}
            </div>
          </div>

          {otpSent && (
            <div className="rounded-xl bg-[#FAE8EF]/70 border border-[#EBC1CF] p-3 space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="settings-otp"
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
                >
                  <KeyRound className="w-3 h-3 text-[#B54368]" />
                  Enter OTP
                </label>

                {cooldown > 0 ? (
                  <span className="text-[11px] font-semibold text-[#8C6570] tabular-nums">
                    Resend in {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[11px] font-bold text-[#A63A5F] hover:underline cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  id="settings-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (error) setError(null);
                  }}
                  className="flex-1 min-w-0 h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-center text-sm font-extrabold tracking-[0.28em] text-[#3E2329] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
                />
                <button
                  type="submit"
                  className="shrink-0 h-10 px-5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Verify
                </button>
              </div>
            </div>
          )}

          {isVerified && isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setOtpSent(false);
                setError(null);
              }}
              className="text-xs font-bold text-[#754E59] hover:text-[#3E2329] cursor-pointer"
            >
              Cancel change
            </button>
          )}
        </form>
      )}
    </section>
  );
};

export default PhoneVerificationCard;