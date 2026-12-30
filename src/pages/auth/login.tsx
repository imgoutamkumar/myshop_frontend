import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useLoginMutation } from "@/redux/services/authApi";
import { setCredentials } from "@/redux/slices/authSlice";

const loginFormSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const errData = (
      error as { data?: { message?: string; error?: string } }
    ).data;
    if (errData?.message) return errData.message;
    if (errData?.error) return errData.error;
  }
  return "Invalid email or password. Please try again.";
}

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const justRegistered = Boolean(
    (location.state as { registered?: boolean } | null)?.registered
  );

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);

    try {
      const response = await login(values).unwrap();

      if (
        response.status?.toLowerCase() !== "success" ||
        !response.data?.token
      ) {
        setApiError(response.message || "Login failed. Please try again.");
        return;
      }

      const { token, user } = response.data;

      dispatch(setCredentials({ token, user }));
      form.reset();

      const role = user?.role?.toLowerCase();
      if (role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (role === "user") {
        navigate("/shop/home", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[2.25rem] border border-[#E3ACBF] bg-[#FFF6F9]/95 shadow-[0_24px_60px_rgba(116,32,62,0.22)] ring-1 ring-white/80 backdrop-blur-xl">
      {/* Top Berry-Rose Couture Accent Ribbon */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#E07A9E] via-[#B8436A] to-[#7D2444]"
      />

      <div className="p-6 sm:p-9">
        {/* Segmented Auth Mode Switcher */}
        <div className="mb-7 grid grid-cols-2 rounded-full border border-[#E6B5C6] bg-[#F8DCE6]/85 p-1 shadow-inner">
          <span className="flex items-center justify-center rounded-full bg-[#46212C] py-2 text-xs font-bold tracking-wide text-[#FFF5F8] shadow-sm">
            Sign In
          </span>
          <Link
            to="/auth/register"
            className="flex items-center justify-center rounded-full py-2 text-xs font-semibold tracking-wide text-[#754A57] transition-colors hover:text-[#3E2329]"
          >
            Create Account
          </Link>
        </div>

        {/* Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#E5AEC0] bg-[#FAE1EA] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9E3558]">
            <Sparkles className="h-3 w-3 text-[#C8557A]" />
            Atelier Member
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#3B1E26] sm:text-[2rem]">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#75505B]">
            Sign in to access your wishlist, bag, and orders
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-5"
        >
          {/* Post-Registration Success Banner */}
          {justRegistered && !apiError && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-2xl border border-emerald-300/90 bg-emerald-50/90 px-3.5 py-3 text-xs font-semibold text-emerald-800 shadow-xs sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Account created! Sign in to start exploring ♡</span>
            </div>
          )}

          {/* Error Alert */}
          {apiError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border border-[#DC819E] bg-[#FCE2EB] px-3.5 py-3 text-xs font-semibold text-[#962247] shadow-xs sm:text-sm"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#B8305B]" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Email Field */}
          <div className="flex flex-col gap-2">
            <Label
              htmlFor="email"
              className="ml-1 text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Email Address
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
                placeholder="you@example.com"
                className={`h-12 rounded-2xl border bg-white/90 pl-10 pr-4 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
                  errors.email
                    ? "border-[#C93B66] focus-visible:border-[#C93B66] focus-visible:ring-[#C93B66]/25"
                    : "border-[#E3B0C1] hover:border-[#D48EA6] focus-visible:border-[#B8436A] focus-visible:ring-[#B8436A]/25"
                }`}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <span className="ml-1 text-xs font-semibold text-[#B8305B]">
                {errors.email.message}
              </span>
            )}
          </div>

          {/* Password Field */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <Label
                htmlFor="password"
                className="text-[11px] font-bold uppercase tracking-wider text-[#6E4450]"
              >
                Password
              </Label>
              <Link
                to="/auth/forgot-password"
                className="text-xs font-semibold text-[#A63A5F] transition-colors hover:text-[#782240] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="group relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A87586] transition-colors group-focus-within:text-[#B54368]"
              />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                disabled={isLoading}
                aria-invalid={!!errors.password}
                placeholder="Enter your password"
                className={`h-12 rounded-2xl border bg-white/90 pl-10 pr-11 text-sm font-medium text-[#3B1E26] placeholder:text-[#AD8692] shadow-xs transition-all focus-visible:ring-2 ${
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
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#966876] transition-colors hover:bg-[#FAE1EA] hover:text-[#46212C] disabled:opacity-50 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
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

          {/* Primary CTA */}
          <Button
            type="submit"
            disabled={isLoading}
            className="group mt-2 h-12 w-full rounded-full bg-gradient-to-r from-[#CF567D] via-[#B53F66] to-[#8F2A4C] text-sm font-bold tracking-wide text-white shadow-[0_12px_28px_rgba(162,48,86,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(162,48,86,0.5)] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing you in...
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                Sign In
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            )}
          </Button>
        </form>

        {/* Stitched Divider + Footer Link */}
        <div className="mt-7 border-t border-dashed border-[#E3B0C1] pt-5 text-center">
          <p className="text-sm font-medium text-[#75505B]">
            New to PikaPika?{" "}
            <Link
              to="/auth/register"
              className="font-bold text-[#A63A5F] transition-colors hover:text-[#782240] hover:underline"
            >
              Create your account ♡
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;