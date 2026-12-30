import { useRef } from "react";

interface OtpDigitInputProps {
  value: string;
  length?: number;
  disabled?: boolean;
  hasError?: boolean;
  onChange: (nextOtp: string) => void;
  onComplete?: (code: string) => void;
}

const OtpDigitInput = ({
  value,
  length = 6,
  disabled = false,
  hasError = false,
  onChange,
  onComplete,
}: OtpDigitInputProps) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const updateOtp = (nextDigits: string[], focusIndex?: number) => {
    const joined = nextDigits.join("").slice(0, length);
    onChange(joined);
    if (focusIndex !== undefined && focusIndex >= 0 && focusIndex < length) {
      inputRefs.current[focusIndex]?.focus();
    }
    if (joined.length === length && /^\d+$/.test(joined)) {
      onComplete?.(joined);
    }
  };

  const handleChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[idx] = "";
      updateOtp(next);
      return;
    }

    // Handle multi-character input (mobile autofill / paste)
    if (clean.length > 1) {
      const next = [...digits];
      clean
        .slice(0, length - idx)
        .split("")
        .forEach((ch, offset) => {
          next[idx + offset] = ch;
        });
      const nextFocus = Math.min(idx + clean.length, length - 1);
      updateOtp(next, nextFocus);
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    updateOtp(next, idx < length - 1 ? idx + 1 : idx);
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = "";
        updateOtp(next);
      } else if (idx > 0) {
        const next = [...digits];
        next[idx - 1] = "";
        updateOtp(next, idx - 1);
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;

    const next = Array.from({ length }, (_, idx) => pasted[idx] ?? "");
    updateOtp(next, Math.min(pasted.length, length - 1));
  };

  return (
    <div
      className="grid grid-cols-6 gap-1.5 sm:gap-2.5 max-w-[340px] mx-auto"
      aria-label={`${length}-digit verification code`}
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={length}
          disabled={disabled}
          value={digit}
          aria-label={`Digit ${idx + 1}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.currentTarget.select()}
          className={`h-12 sm:h-14 w-full rounded-xl sm:rounded-2xl border-2 text-center text-lg sm:text-xl font-extrabold tabular-nums transition-all focus:outline-none disabled:opacity-55 ${
            hasError
              ? "border-[#C93B66] bg-[#FCE2EB]/55 text-[#962247] focus:ring-2 focus:ring-[#C93B66]/25"
              : digit
              ? "border-[#C8557A] bg-[#FFF6F9] text-[#3E2329] shadow-xs focus:ring-2 focus:ring-[#C8557A]/30"
              : "border-[#E3B0C1] bg-white text-[#3E2329] focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25"
          }`}
        />
      ))}
    </div>
  );
};

export default OtpDigitInput;