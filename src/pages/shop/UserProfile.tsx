import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  Bell,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  Heart,
  HelpCircle,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Ticket,
  User as UserIcon,
  Wallet,
} from "lucide-react";

import {
  useGetUserProfileQuery,
  useLogoutMutation,
} from "@/redux/services/authApi";
import { logout as logoutAction } from "@/redux/slices/authSlice";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";

interface ProfileUser {
  id?: string;
  username?: string;
  full_name: string;
  email: string;
  role?: string;
  gender?: string;
  phone?: string;
  phone_verified?: boolean;
  avatar?: string;
  created_at?: string;
}

interface MenuLinkItem {
  to: string;
  title: string;
  subtitle: string;
  icon: typeof ShoppingBag;
  badge?: string;
}

// Route map for your separate account pages (adjust paths if needed)
const SHOPPING_LINKS: MenuLinkItem[] = [
  {
    to: "/shop/orders",
    title: "Orders & Tracking",
    subtitle: "Live status, invoices & reorders",
    icon: ShoppingBag,
  },
  {
    to: "/shop/returns",
    title: "Returns & Refunds",
    subtitle: "Parcel pickups & refund status",
    icon: RotateCcw,
  },
  {
    to: "/shop/wishlist",
    title: "Saved Wishlist",
    subtitle: "Your favorite pieces saved for later",
    icon: Heart,
  },
  {
    to: "/shop/reviews",
    title: "Reviews & Ratings",
    subtitle: "Rate delivered pieces & view history",
    icon: Star,
  },
];

const ACCOUNT_LINKS: MenuLinkItem[] = [
  {
    to: "/shop/addresses",
    title: "Saved Addresses",
    subtitle: "Shipping & pickup locations",
    icon: MapPin,
  },
  {
    to: "/shop/rewards",
    title: "Credits & Coupons",
    subtitle: "Store wallet & boutique offers",
    icon: Ticket,
  },
  {
    to: "/shop/settings",
    title: "Security & Alerts",
    subtitle: "Password, phone OTP & notifications",
    icon: Bell,
  },
  {
    to: "/shop/support",
    title: "Help & Support",
    subtitle: "Delivery help, sizing & FAQs",
    icon: HelpCircle,
  },
];

const QUICK_TILES = [
  { to: "/shop/orders", label: "Orders", icon: ShoppingBag },
  { to: "/shop/wishlist", label: "Wishlist", icon: Heart },
  { to: "/shop/addresses", label: "Addresses", icon: MapPin },
  { to: "/shop/rewards", label: "Credits", icon: Wallet },
];

const formatMemberDate = (iso?: string) => {
  if (!iso) return "Recent member";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Recent member";
  return parsed.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name?: string) => {
  if (!name?.trim()) return "";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const ProfileSkeleton = () => (
  <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif]">
    <AbstractCuteBackground />
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
    />
    <div className="relative z-10 max-w-5xl mx-auto px-2.5 sm:px-6 py-3 sm:py-8 space-y-3 sm:space-y-6">
      <div className="h-32 sm:h-44 rounded-2xl sm:rounded-[2rem] bg-gradient-to-r from-[#F6D5E0] via-[#FCEBF0] to-[#F6D5E0] animate-pulse border border-[#E6B2C3]" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6">
        <div className="lg:col-span-5 h-64 rounded-2xl sm:rounded-[2rem] bg-[#F6D5E0]/80 animate-pulse border border-[#E6B2C3]" />
        <div className="lg:col-span-7 h-64 rounded-2xl sm:rounded-[2rem] bg-[#F6D5E0]/80 animate-pulse border border-[#E6B2C3]" />
      </div>
    </div>
  </div>
);

const MenuGroup = ({
  title,
  items,
}: {
  title: string;
  items: MenuLinkItem[];
}) => (
  <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_10px_28px_rgba(166,64,98,0.11)] overflow-hidden">
    <h2 className="px-3.5 sm:px-5 pt-3 pb-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#8C5B6A] border-b border-[#EBC1CF]/70 bg-[#FAE8EF]/45">
      {title}
    </h2>
    <div className="divide-y divide-[#EBC1CF]/70">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className="group flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-5 sm:py-3.5 hover:bg-[#FAE8EF]/65 active:bg-[#F6D7E3]/70 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="size-9 sm:size-10 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0 group-hover:bg-[#C8557A] group-hover:border-[#C8557A] transition-colors">
                <Icon className="w-4 h-4 text-[#B54368] group-hover:text-white transition-colors" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] sm:text-sm font-bold text-[#3E2329] group-hover:text-[#9E385A] transition-colors truncate">
                  {item.title}
                </p>
                <p className="text-[11px] sm:text-xs text-[#754E59] truncate">
                  {item.subtitle}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B58996] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-[#9E385A]" />
          </Link>
        );
      })}
    </div>
  </section>
);

const UserProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const token = useSelector(
    (state: { auth: { token: string | null } }) => state.auth.token
  );

  const {
    data: profileResponse,
    isLoading,
    error,
    refetch,
  } = useGetUserProfileQuery(undefined, { skip: !token });

  const [logoutMutation, { isLoading: isLoggingOut }] = useLogoutMutation();

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Partial<ProfileUser>>({});
  const [isEditing, setIsEditing] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const baseUser: ProfileUser = useMemo(
    () =>
      (profileResponse as ProfileUser | undefined) ?? {
        full_name: "Boutique Member",
        username: "member",
        email: "member@example.com",
      },
    [profileResponse]
  );

  const user: ProfileUser = useMemo(
    () => ({
      ...baseUser,
      ...overrides,
      avatar: avatarPreview ?? overrides.avatar ?? baseUser.avatar,
    }),
    [baseUser, overrides, avatarPreview]
  );

  const [formState, setFormState] = useState({
    full_name: "",
    phone: "",
    gender: "female",
  });

  useEffect(() => {
    setFormState({
      full_name: user.full_name ?? "",
      phone: user.phone ?? "",
      gender: user.gender ?? "female",
    });
  }, [user.full_name, user.phone, user.gender]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  useEffect(() => {
    if (!savedToast) return;
    const t = setTimeout(() => setSavedToast(null), 2400);
    return () => clearTimeout(t);
  }, [savedToast]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(URL.createObjectURL(file));
    // Connect your avatar upload mutation here
    setSavedToast("Profile photo updated ♡");
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.full_name.trim()) return;
    // Connect your updateUserProfile mutation here
    setOverrides((prev) => ({
      ...prev,
      full_name: formState.full_name.trim(),
      phone: formState.phone.trim(),
      gender: formState.gender,
    }));
    setIsEditing(false);
    setSavedToast("Profile saved ♡");
  };

  const handleSignOut = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Clear local session even if backend token expired
    } finally {
      dispatch(logoutAction());
      navigate("/auth/login", { replace: true });
    }
  };

  // ==================== UNAUTHENTICATED ====================
  if (!token) {
    return (
      <div className="relative min-h-[72vh] flex items-center justify-center px-3 text-[#3E2329] font-['Quicksand',sans-serif]">
        <AbstractCuteBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
        />
        <div className="relative z-10 max-w-sm w-full rounded-3xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-6 sm:p-8 text-center shadow-[0_18px_45px_rgba(148,52,85,0.2)]">
          <div className="mx-auto mb-3 size-12 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#A63A5F]" />
          </div>
          <h1 className="text-xl font-serif font-semibold mb-1.5">
            Sign in to your account
          </h1>
          <p className="text-xs sm:text-sm text-[#724F58] mb-5">
            Access your orders, returns, addresses, and saved wishlist.
          </p>
          <Link
            to="/auth/login"
            className="inline-flex items-center justify-center w-full py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-sm font-bold shadow-md"
          >
            Sign In ✦
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) return <ProfileSkeleton />;

  if (error) {
    return (
      <div className="relative min-h-[72vh] flex items-center justify-center px-3 text-[#3E2329] font-['Quicksand',sans-serif]">
        <AbstractCuteBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
        />
        <div className="relative z-10 max-w-sm w-full rounded-3xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-6 sm:p-8 text-center shadow-[0_18px_45px_rgba(148,52,85,0.2)]">
          <AlertCircle className="w-9 h-9 text-[#B8305B] mx-auto mb-2.5" />
          <h1 className="text-lg font-serif font-semibold mb-1">
            Couldn&apos;t load profile
          </h1>
          <p className="text-xs text-[#724F58] mb-5">
            Please retry or sign in again if your session expired.
          </p>
          <div className="flex gap-2.5">
            <Button
              type="button"
              onClick={() => refetch()}
              className="flex-1 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Retry
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              className="flex-1 rounded-full border-[#D894AA] text-[#7A384D] hover:bg-[#F8DCE6] font-semibold cursor-pointer"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />

      {/* Warm Dusty-Rose Atmospheric Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {/* Lightweight Toast */}
      {savedToast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8]" />
          <span>{savedToast}</span>
        </div>
      )}

      <div className="relative z-10 max-w-5xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-12 sm:pb-20 space-y-2.5 sm:space-y-6">
        {/* ==================== 1. COMPACT PROFILE HERO ==================== */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_12px_32px_rgba(166,64,98,0.14)]">
          {/* Desktop Banner / Mobile Thin Accent */}
          <div
            aria-hidden="true"
            className="h-1 sm:h-20 w-full bg-gradient-to-r from-[#522332] via-[#9C3559] to-[#CE5B80] relative"
          >
            <span className="hidden sm:inline-flex items-center gap-1.5 absolute top-3.5 right-5 px-3 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-[#FFE6EE]">
              <Sparkles className="w-3 h-3 text-[#F7C97E]" />
              Atelier Member
            </span>
          </div>

          <div className="px-3 pt-3 sm:px-7 sm:pt-0 sm:-mt-11">
            <div className="flex items-center sm:items-end justify-between gap-2.5">
              {/* Avatar + Name */}
              <div className="flex items-center sm:items-end gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="relative shrink-0">
                  <Avatar className="size-14 sm:size-24 border-2 sm:border-4 border-[#FFF6F9] ring-2 ring-[#E4AEBF] shadow-md">
                    <AvatarImage src={user.avatar} alt={user.full_name} />
                    <AvatarFallback className="bg-gradient-to-br from-[#F7D7E3] to-[#E5A7BC] text-[#46242E] text-base sm:text-2xl font-serif font-semibold">
                      {getInitials(user.full_name) || (
                        <UserIcon className="w-6 h-6 text-[#9E385A]" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Change profile photo"
                    className="absolute -bottom-0.5 -right-0.5 sm:bottom-1 sm:right-1 size-6 sm:size-7 rounded-full bg-[#46242E] hover:bg-[#B54368] text-white border-2 border-[#FFF6F9] flex items-center justify-center shadow-sm cursor-pointer"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                <div className="min-w-0 flex-1 sm:pb-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate leading-tight">
                      {user.full_name}
                    </h1>
                    {user.username && (
                      <span className="hidden sm:inline text-xs font-semibold text-[#9E385A]">
                        @{user.username}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] sm:text-sm text-[#754E59] font-medium truncate">
                    {user.email}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[10px] font-bold text-[#9E385A]">
                      <ShieldCheck className="w-3 h-3" />
                      Verified
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-[#8C5B6A]">
                      Since {formatMemberDate(user.created_at)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Desktop Sign Out */}
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleSignOut}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 mb-1 rounded-full bg-[#46242E] hover:bg-[#321720] text-xs font-bold text-[#FFF5F8] shadow-sm transition-colors cursor-pointer disabled:opacity-60 shrink-0"
              >
                {isLoggingOut ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                Sign Out
              </button>
            </div>

            {/* 4-Column Quick Shortcut Strip (direct links to separate pages) */}
            <div className="grid grid-cols-4 sm:gap-3 mt-3 sm:mt-5 -mx-3 sm:mx-0 sm:pb-5 border-t border-[#E8B8C8]/75 sm:border-t sm:pt-4 divide-x divide-[#E8B8C8]/65 sm:divide-x-0 bg-[#FAE8EF]/50 sm:bg-transparent">
              {QUICK_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <Link
                    key={tile.to}
                    to={tile.to}
                    className="group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2.5 py-2.5 px-1 sm:px-3.5 sm:py-2.5 sm:rounded-2xl sm:bg-[#FAE8EF]/75 hover:bg-[#F5D3DF] sm:border sm:border-[#EBC1CF] transition-colors"
                  >
                    <span className="size-7 sm:size-9 rounded-lg sm:rounded-xl bg-[#FFF6F9] border border-[#E5B2C3] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B54368]" />
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-[#3E2329] group-hover:text-[#9E385A]">
                      {tile.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== 2. PERSONAL DETAILS + PAGE NAVIGATION HUB ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-6 items-start">
          {/* LEFT: Personal Details Card (View + Inline Edit) */}
          <section className="lg:col-span-5 rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.11)]">
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E8B8C8]">
              <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329]">
                Personal Details
              </h2>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F8DCE6] hover:bg-[#F3CAD8] text-[11px] font-bold text-[#9E385A] transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveDetails} className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={formState.full_name}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, full_name: e.target.value }))
                    }
                    className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#C8557A]/35"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                    Mobile Number
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="10-digit number"
                    value={formState.phone}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        phone: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                    className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#C8557A]/35"
                  />
                </label>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
                    Gender
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {["female", "male", "others"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          setFormState((s) => ({ ...s, gender: g }))
                        }
                        className={`h-9 rounded-full text-xs font-bold capitalize border transition-colors cursor-pointer ${
                          formState.gender === g
                            ? "bg-[#C8557A] border-[#C8557A] text-white"
                            : "bg-white border-[#E2ADC0] text-[#6E4450]"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2 rounded-full bg-[#F8DCE6] text-[#5C3640] text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="divide-y divide-[#EBC1CF]/70">
                {[
                  { icon: UserIcon, label: "Name", value: user.full_name },
                  {
                    icon: Sparkles,
                    label: "Username",
                    value: user.username ? `@${user.username}` : "Not set",
                  },
                  { icon: Mail, label: "Email", value: user.email },
                  {
                    icon: Phone,
                    label: "Phone",
                    value: user.phone ? `+91 ${user.phone}` : "Not added",
                  },
                  {
                    icon: UserIcon,
                    label: "Gender",
                    value: user.gender
                      ? user.gender.charAt(0).toUpperCase() +
                        user.gender.slice(1)
                      : "Not set",
                  },
                  {
                    icon: Clock,
                    label: "Joined",
                    value: formatMemberDate(user.created_at),
                  },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8C5B6A] shrink-0">
                        <Icon className="w-3.5 h-3.5 text-[#B54368]" />
                        {row.label}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#3E2329] truncate text-right">
                        {row.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Phone Verification CTA Link (routes to /shop/settings) */}
            {!user.phone_verified && (
              <Link
                to="/shop/settings"
                className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-amber-300/90 bg-amber-50/90 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100/80 transition-colors"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  Verify mobile for delivery OTPs
                </span>
                <ChevronRight className="w-4 h-4 text-amber-700 shrink-0" />
              </Link>
            )}
          </section>

          {/* RIGHT: Separate Page Navigation Groups */}
          <div className="lg:col-span-7 space-y-2.5 sm:space-y-5">
            <MenuGroup title="My Shopping" items={SHOPPING_LINKS} />
            <MenuGroup title="Account & Preferences" items={ACCOUNT_LINKS} />

            {/* Mobile Sign Out Button */}
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleSignOut}
              className="sm:hidden w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-[#DF9FB5] bg-[#FFF6F9]/95 text-xs font-bold text-[#9B274C] active:bg-[#FCE2EB] shadow-xs cursor-pointer disabled:opacity-60"
            >
              {isLoggingOut ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              {isLoggingOut ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;