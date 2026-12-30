import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from "lucide-react";

import {
  useGetUserProfileQuery,
  useLogoutMutation,
} from "@/redux/services/authApi";
import { baseApi } from "@/redux/services/baseApi";
import { useGetAdminAuditLogsQuery } from "@/redux/services/adminApi";
import { useUpdateUserProfileMutation } from "@/redux/services/ordersApi";
import { logout as logoutAction } from "@/redux/slices/authSlice";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AdminProfileUser {
  id?: string;
  username?: string;
  fullname: string;
  email: string;
  role: string;
  gender?: string;
  phone?: string;
  email_verified?: boolean;
  phone_verified?: boolean;
  avatar?: string;
  created_at?: string;
}

interface AuditLogEntry {
  ID?: string;
  id?: string;
  Action?: string;
  action?: string;
  EntityType?: string;
  entity_type?: string;
  IPAddress?: string;
  ip_address?: string;
  CreatedAt?: string;
  created_at?: string;
}

const ADMIN_CAPABILITIES = [
  { label: "Catalog & Inventory", desc: "Products, variants & low-stock restock" },
  { label: "Shiprocket Dispatch", desc: "AWB labels, pickups & tracking sync" },
  { label: "Returns & Refunds", desc: "Reverse pickups & QC settlement" },
  { label: "Store Controls", desc: "Coupons, banners & GST configuration" },
];

function getInitials(name?: string): string {
  if (!name?.trim()) return "";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTimestamp(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const AdminProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const token = useSelector(
    (state: { auth?: { token?: string | null } }) => state.auth?.token
  );

  const {
    data: profileResponse,
    isLoading,
    error,
    refetch,
  } = useGetUserProfileQuery(undefined, { skip: !token });

  const {
    data: auditData,
    isLoading: isAuditLoading,
    isFetching: isAuditFetching,
    refetch: refetchLogs,
  } = useGetAdminAuditLogsQuery({ page: 1 }, { skip: !token });

  const [updateUserProfile, { isLoading: isSaving }] =
    useUpdateUserProfileMutation();
  const [logoutMutation, { isLoading: isLoggingOut }] = useLogoutMutation();

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Partial<AdminProfileUser>>({});
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{
    text: string;
    tone: "ok" | "err";
  } | null>(null);

  const baseUser: AdminProfileUser = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = (profileResponse as any)?.data ?? profileResponse;
    if (!raw || typeof raw !== "object") {
      return {
        fullname: "Studio Admin",
        username: "admin",
        email: "admin@pikapika.in",
        role: "Admin",
      };
    }
    return {
      id: raw.id ?? raw.ID,
      username: raw.username ?? raw.Username,
      fullname: raw.fullname ?? raw.Fullname ?? "Studio Admin",
      email: raw.email ?? raw.Email ?? "",
      role: raw.role ?? raw.Role?.Name ?? "Admin",
      gender: raw.gender ?? raw.Gender,
      phone: raw.phone ?? raw.Phone,
      email_verified: Boolean(raw.email_verified ?? raw.EmailVerified ?? true),
      phone_verified: Boolean(raw.phone_verified ?? raw.PhoneVerified ?? false),
      avatar: raw.avatar,
      created_at: raw.created_at ?? raw.CreatedAt,
    };
  }, [profileResponse]);

  const adminUser: AdminProfileUser = useMemo(
    () => ({
      ...baseUser,
      ...overrides,
      avatar: avatarPreview ?? overrides.avatar ?? baseUser.avatar,
    }),
    [baseUser, overrides, avatarPreview]
  );

  const [formState, setFormState] = useState({
    fullname: "",
    gender: "female",
  });

  useEffect(() => {
    setFormState({
      fullname: adminUser.fullname ?? "",
      gender: adminUser.gender ?? "female",
    });
  }, [adminUser.fullname, adminUser.gender]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const auditLogs: AuditLogEntry[] = useMemo(
    () => (auditData?.logs ?? []).slice(0, 8),
    [auditData?.logs]
  );

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(URL.createObjectURL(file));
    setToast({ text: "Avatar preview updated", tone: "ok" });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = formState.fullname.trim();
    if (cleaned.length < 2) return;

    try {
      await updateUserProfile({
        fullname: cleaned,
        gender: formState.gender,
      }).unwrap();
      setOverrides((prev) => ({
        ...prev,
        fullname: cleaned,
        gender: formState.gender,
      }));
      setIsEditing(false);
      setToast({ text: "Admin profile saved ✓", tone: "ok" });
      void refetch();
    } catch (err) {
      setToast({
        text: getApiError(err, "Failed to update profile."),
        tone: "err",
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Clear client state even if session already expired
    } finally {
      dispatch(logoutAction());
      dispatch(baseApi.util.resetApiState());
      navigate("/auth/login", { replace: true });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[#140A0F] text-[#FCEFF4] font-['Quicksand',sans-serif] p-4 sm:p-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="h-44 rounded-3xl bg-[#221119] border border-[#3E202E] animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 h-72 rounded-3xl bg-[#221119] border border-[#3E202E] animate-pulse" />
            <div className="lg:col-span-7 h-72 rounded-3xl bg-[#221119] border border-[#3E202E] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen w-full bg-[#140A0F] text-[#FCEFF4] font-['Quicksand',sans-serif] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl border border-[#5A293C] bg-[#1F1017] p-7 text-center shadow-2xl space-y-3">
          <AlertCircle className="w-9 h-9 text-[#F0759D] mx-auto" />
          <h1 className="text-lg font-serif font-semibold">
            Could not load admin profile
          </h1>
          <p className="text-xs text-[#B890A0]">
            Your admin session may have expired or the server is unreachable.
          </p>
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => refetch()}
              className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 py-2.5 rounded-full bg-[#2E1722] border border-[#552B3D] text-[#F2D5E0] text-xs font-bold cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#140A0F] text-[#FCEFF4] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#C8557A] selection:text-white">
      {/* Subtle Velvet Plum Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_top_right,rgba(200,85,122,0.16),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(122,38,70,0.18),transparent_50%)]"
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold shadow-2xl ${
            toast.tone === "ok"
              ? "border-[#73374F] bg-[#2B141F] text-[#FCEFF4]"
              : "border-rose-500/50 bg-[#3B131F] text-rose-200"
          }`}
        >
          {toast.tone === "ok" ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#F48FB1] shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="relative z-10 max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-7 space-y-4">
        {/* ==================== TOP NAVIGATION STRIP ==================== */}
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#221119] hover:bg-[#2F1823] border border-[#472534] text-xs font-bold text-[#ECCCD8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#E57399]" />
            Command Center
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#221119] hover:bg-[#2F1823] border border-[#472534] text-xs font-bold text-[#ECCCD8] transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-[#E57399]" />
              <span className="hidden sm:inline">Store Settings</span>
            </Link>

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#3A1624] hover:bg-[#521D32] border border-[#6E2D45] text-xs font-bold text-[#FFDCE8] transition-colors cursor-pointer disabled:opacity-55"
            >
              {isLoggingOut ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogOut className="w-3.5 h-3.5 text-[#FF8FB3]" />
              )}
              Sign Out
            </button>
          </div>
        </div>

        {/* ==================== 1. DARK EXECUTIVE HERO CARD ==================== */}
        <section className="relative overflow-hidden rounded-3xl border border-[#472433] bg-[#1E1017]/95 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
          {/* Berry-Noir Gradient Strip */}
          <div
            aria-hidden="true"
            className="h-20 sm:h-24 w-full bg-gradient-to-r from-[#2D121F] via-[#6D2240] to-[#B54368] relative"
          >
            <span className="inline-flex items-center gap-1.5 absolute top-3.5 right-4 sm:right-6 px-3 py-1 rounded-full bg-[#140A0F]/60 border border-white/15 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-widest text-[#FFDCE8]">
              <Sparkles className="w-3 h-3 text-[#F7C97E]" />
              {adminUser.role} Console
            </span>
          </div>

          <div className="px-4 sm:px-7 pb-5 sm:pb-6 -mt-10 sm:-mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-3.5 sm:gap-5 min-w-0">
                <div className="relative shrink-0">
                  <Avatar className="size-20 sm:size-24 border-4 border-[#1E1017] ring-2 ring-[#C8557A]/70 shadow-xl">
                    <AvatarImage
                      src={adminUser.avatar}
                      alt={adminUser.fullname}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-[#522034] to-[#2B111C] text-[#FFDCE8] text-xl sm:text-2xl font-serif font-semibold">
                      {getInitials(adminUser.fullname) || (
                        <UserIcon className="w-7 h-7 text-[#E57399]" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Update avatar"
                    className="absolute bottom-0.5 right-0.5 size-7 rounded-full bg-[#C8557A] hover:bg-[#DF688E] text-white border-2 border-[#1E1017] flex items-center justify-center shadow-md cursor-pointer transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                <div className="min-w-0 pb-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-serif font-semibold text-[#FFF4F8] truncate">
                      {adminUser.fullname}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#3A1927] border border-[#6E304A] text-[10px] font-extrabold uppercase tracking-wider text-[#FF9EB8]">
                      <ShieldCheck className="w-3 h-3" />
                      {adminUser.role}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#C49CAC] font-medium truncate mt-0.5">
                    {adminUser.email}
                    {adminUser.username ? ` · @${adminUser.username}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2A1520] border border-[#4D2939] text-[#E4C2D0]">
                  <Clock className="w-3.5 h-3.5 text-[#E57399]" />
                  Member since {formatDate(adminUser.created_at)}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-700/50 text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active Session
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 2. DETAILS & AUDIT ACTIVITY GRID ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT: Admin Identity & Security */}
          <div className="lg:col-span-5 space-y-4">
            <section className="rounded-3xl border border-[#472433] bg-[#1E1017]/95 p-4 sm:p-5 shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#3A1E2B]">
                <h2 className="text-base font-serif font-semibold text-[#FFF4F8]">
                  Admin Details
                </h2>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#2E1722] hover:bg-[#3F1F2E] border border-[#5B2E41] text-[11px] font-bold text-[#FF9EB8] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B890A0]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={formState.fullname}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          fullname: e.target.value,
                        }))
                      }
                      className="w-full h-10 rounded-xl border border-[#5A2D40] bg-[#140A0F] px-3.5 text-sm font-semibold text-[#FCEFF4] focus:outline-none focus:border-[#D65C84] focus:ring-2 focus:ring-[#D65C84]/25"
                    />
                  </label>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B890A0]">
                      Gender
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: "female", label: "Female" },
                        { value: "male", label: "Male" },
                        { value: "other", label: "Other" },
                      ].map((g) => {
                        const active =
                          formState.gender === g.value ||
                          (g.value === "other" &&
                            formState.gender === "others");
                        return (
                          <button
                            key={g.value}
                            type="button"
                            onClick={() =>
                              setFormState((s) => ({ ...s, gender: g.value }))
                            }
                            className={`h-9 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                              active
                                ? "bg-[#C8557A] border-[#E07598] text-white"
                                : "bg-[#140A0F] border-[#4A2636] text-[#C49CAC] hover:border-[#783D55]"
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] hover:from-[#DF698E] hover:to-[#B8436A] disabled:opacity-55 text-white text-xs font-bold cursor-pointer"
                    >
                      {isSaving && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      Save Changes
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-2.5 rounded-full bg-[#2B1520] border border-[#4D2939] text-[#E4C2D0] text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-[#341A26]">
                  {[
                    {
                      icon: UserIcon,
                      label: "Name",
                      value: adminUser.fullname,
                    },
                    { icon: Mail, label: "Email", value: adminUser.email },
                    {
                      icon: Phone,
                      label: "Mobile",
                      value: adminUser.phone
                        ? adminUser.phone.startsWith("+")
                          ? adminUser.phone
                          : `+91 ${adminUser.phone}`
                        : "Not linked",
                    },
                    {
                      icon: ShieldCheck,
                      label: "Role",
                      value: adminUser.role,
                    },
                    {
                      icon: UserIcon,
                      label: "Gender",
                      value: adminUser.gender
                        ? adminUser.gender.charAt(0).toUpperCase() +
                          adminUser.gender.slice(1)
                        : "Not set",
                    },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5"
                      >
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A87F90] shrink-0">
                          <Icon className="w-3.5 h-3.5 text-[#D8658B]" />
                          {row.label}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#FCEFF4] truncate text-right">
                          {row.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Quick Security Controls */}
            <section className="rounded-3xl border border-[#472433] bg-[#1E1017]/95 p-4 sm:p-5 space-y-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#B890A0]">
                Security &amp; Shortcuts
              </h2>

              <Link
                to="/auth/forgot-password"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#3E202E] bg-[#160B11] hover:bg-[#28141E] hover:border-[#6A334B] px-3.5 py-3 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-xs font-bold text-[#FCEFF4]">
                  <KeyRound className="w-4 h-4 text-[#E57399]" />
                  Reset Admin Password
                </span>
                <span className="text-[11px] font-bold text-[#B890A0]">→</span>
              </Link>

              <Link
                to="/admin/dashboard"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#3E202E] bg-[#160B11] hover:bg-[#28141E] hover:border-[#6A334B] px-3.5 py-3 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-xs font-bold text-[#FCEFF4]">
                  <LayoutDashboard className="w-4 h-4 text-[#E57399]" />
                  Store Command Center
                </span>
                <span className="text-[11px] font-bold text-[#B890A0]">→</span>
              </Link>
            </section>
          </div>

          {/* RIGHT: Role Permissions & Live Audit Activity */}
          <div className="lg:col-span-7 space-y-4">
            {/* Access Scope Grid */}
            <section className="rounded-3xl border border-[#472433] bg-[#1E1017]/95 p-4 sm:p-5 shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
              <h2 className="text-base font-serif font-semibold text-[#FFF4F8] mb-3">
                Access &amp; Privileges
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADMIN_CAPABILITIES.map((cap) => (
                  <div
                    key={cap.label}
                    className="rounded-2xl border border-[#3E202E] bg-[#160B11] p-3.5 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-[#FCEFF4]">
                        {cap.label}
                      </p>
                      <p className="text-[11px] text-[#A87F90] mt-0.5">
                        {cap.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Live Audit Log Feed */}
            <section className="rounded-3xl border border-[#472433] bg-[#1E1017]/95 overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-[#3A1E2B] bg-[#24131B]">
                <h2 className="inline-flex items-center gap-2 text-base font-serif font-semibold text-[#FFF4F8]">
                  <Activity className="w-4 h-4 text-[#E57399]" />
                  Recent Admin Activity
                </h2>
                <button
                  type="button"
                  onClick={() => refetchLogs()}
                  aria-label="Refresh activity log"
                  className="size-8 rounded-full bg-[#160B11] hover:bg-[#2F1823] border border-[#4D2939] flex items-center justify-center text-[#E4C2D0] cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      isAuditFetching ? "animate-spin" : ""
                    }`}
                  />
                </button>
              </div>

              {isAuditLoading ? (
                <div className="p-8 flex items-center justify-center gap-2 text-xs font-bold text-[#B890A0]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E57399]" />
                  Loading audit trail...
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="p-8 text-center text-xs font-semibold text-[#A87F90]">
                  No recent admin actions recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-[#341A26]">
                  {auditLogs.map((log, idx) => {
                    const id = log.ID ?? log.id ?? String(idx);
                    const action = log.Action ?? log.action ?? "admin.action";
                    const entity = log.EntityType ?? log.entity_type ?? "system";
                    const ip = log.IPAddress ?? log.ip_address;
                    const created = log.CreatedAt ?? log.created_at;

                    return (
                      <div
                        key={id}
                        className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#26141D] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-[#FCEFF4]">
                              {action}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#2F1723] border border-[#542A3D] text-[10px] font-bold uppercase text-[#F49AB8]">
                              {entity}
                            </span>
                          </div>
                          {ip && (
                            <p className="text-[10px] font-mono text-[#9A7282] mt-0.5">
                              IP: {ip}
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] font-semibold text-[#B890A0] shrink-0">
                          {formatTimestamp(created)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;