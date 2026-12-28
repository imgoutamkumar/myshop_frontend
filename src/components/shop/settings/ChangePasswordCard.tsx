import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

interface ChangePasswordCardProps {
  onNotify: (message: string, tone?: "success" | "info") => void;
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

const ChangePasswordCard = ({ onNotify }: ChangePasswordCardProps) => {
  const [form, setForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [show, setShow] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [error, setError] = useState<string | null>(null);

  const strength = getPasswordStrength(form.next);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.current.length < 6) {
      setError("Enter your current password.");
      return;
    }
    if (form.next.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (form.next === form.current) {
      setError("New password must be different from your current password.");
      return;
    }
    if (form.next !== form.confirm) {
      setError("New password and confirmation do not match.");
      return;
    }

    // Wire RTK Query:
    // await changePassword({ old_password: form.current, new_password: form.next }).unwrap()
    setForm({ current: "", next: "", confirm: "" });
    onNotify("Password updated securely ✓");
  };

  const fields = [
    {
      key: "current" as const,
      label: "Current Password",
      placeholder: "Enter current password",
      autoComplete: "current-password",
    },
    {
      key: "next" as const,
      label: "New Password",
      placeholder: "At least 6 characters",
      autoComplete: "new-password",
    },
    {
      key: "confirm" as const,
      label: "Confirm New Password",
      placeholder: "Re-enter new password",
      autoComplete: "new-password",
    },
  ];

  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#EBC1CF]/80">
        <span className="size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4 text-[#B54368]" />
        </span>
        <div>
          <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329] leading-tight">
            Change Password
          </h2>
          <p className="text-[11px] sm:text-xs text-[#754E59]">
            Keep your account protected with a strong password
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-[#FCE2EB] border border-[#DC819E] px-3 py-2 text-xs font-semibold text-[#962247]"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {fields.map((field) => (
            <div
              key={field.key}
              className={`space-y-1 ${
                field.key === "current" ? "sm:col-span-2" : ""
              }`}
            >
              <label
                htmlFor={`pw-${field.key}`}
                className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
              >
                {field.label}
              </label>
              <div className="relative">
                <input
                  id={`pw-${field.key}`}
                  type={show[field.key] ? "text" : "password"}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }));
                    if (error) setError(null);
                  }}
                  className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white pl-3.5 pr-10 text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShow((prev) => ({
                      ...prev,
                      [field.key]: !prev[field.key],
                    }))
                  }
                  aria-label={`Toggle ${field.label.toLowerCase()} visibility`}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#8C6570] hover:bg-[#FAE8EF] hover:text-[#3E2329] cursor-pointer"
                >
                  {show[field.key] ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Password Strength Indicator */}
        {form.next && (
          <div className="space-y-1">
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={`h-1.5 rounded-full transition-colors ${
                    strength.score >= level ? strength.barColor : "bg-[#F0CBD8]"
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] font-semibold text-[#754E59]">
              Strength: <span className="text-[#3E2329]">{strength.label}</span>
            </p>
          </div>
        )}

        <button
          type="submit"
          className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-xs sm:text-sm font-bold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </section>
  );
};

export default ChangePasswordCard;