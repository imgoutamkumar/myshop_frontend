import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useLoginMutation } from "@/redux/services/authApi";
import { setCredentials } from "@/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { Label } from "@/components/ui/label";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Eye, EyeOff, AlertCircle } from "lucide-react";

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
  const [login, { isLoading }] = useLoginMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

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

      // Dispatch synchronously before navigate so ProtectedRoute sees auth state immediately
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
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Background Watermark */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[4%] mix-blend-luminosity">
        <img
          src="https://i.pinimg.com/1200x/8f/8e/76/8f8e76542303859ea8cbb2b3ce5d707c.jpg"
          alt="background texture"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Form Card */}
      <div className="z-10 w-full max-w-md rounded-2xl border bg-white/50 p-8 shadow-xl shadow-black/5 backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-black/50 dark:shadow-white/5 sm:p-10">
        <div className="mb-8 flex flex-col space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Welcome back
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enter your credentials to access your account
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-5"
        >
          {apiError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Email Input */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email" className="text-gray-700 dark:text-gray-300">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              disabled={isLoading}
              aria-invalid={!!errors.email}
              placeholder="name@example.com"
              className={`transition-colors ${
                errors.email
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
              {...register("email")}
            />
            {errors.email && (
              <span className="animate-in fade-in text-xs font-medium text-red-500">
                {errors.email.message}
              </span>
            )}
          </div>

          {/* Password Input with Toggle */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-gray-700 dark:text-gray-300"
              >
                Password
              </Label>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                disabled={isLoading}
                aria-invalid={!!errors.password}
                placeholder="••••••••"
                className={`pr-10 transition-colors ${
                  errors.password
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
                {...register("password")}
              />
              <button
                type="button"
                disabled={isLoading}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition-colors hover:text-gray-700 disabled:opacity-50 dark:text-gray-400 dark:hover:text-gray-200"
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
              <span className="animate-in fade-in text-xs font-medium text-red-500">
                {errors.password.message}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full font-medium transition-all hover:shadow-md active:scale-[0.98]"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Don&apos;t have an account?{" "}
          <Link
            to="/auth/register"
            className="font-semibold text-primary transition-colors hover:text-primary/80 hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;