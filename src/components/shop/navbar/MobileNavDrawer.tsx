import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronRight,
  Heart,
  HelpCircle,
  Home,
  LayoutGrid,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Ticket,
  User as UserIcon,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface NavbarUser {
  full_name?: string;
  email?: string;
  avatar?: string;
}

interface MobileNavDrawerProps {
  open: boolean;
  user: NavbarUser | null;
  isLoggedIn: boolean;
  isLoggingOut: boolean;
  cartCount: number;
  wishlistCount: number;
  onClose: () => void;
  onSignOut: () => void;
}

const SHOP_LINKS = [
  { to: "/shop/home", label: "Home", icon: Home },
  { to: "/shop/products", label: "All Products", icon: LayoutGrid },
  { to: "/shop/collections", label: "Collections", icon: Sparkles },
];

const ACCOUNT_LINKS = [
  { to: "/shop/orders", label: "My Orders", icon: ShoppingBag },
  { to: "/shop/returns", label: "Returns & Refunds", icon: RotateCcw },
  { to: "/shop/wishlist", label: "Saved Wishlist", icon: Heart },
  { to: "/shop/addresses", label: "Saved Addresses", icon: MapPin },
  { to: "/shop/rewards", label: "Credits & Coupons", icon: Ticket },
  { to: "/shop/settings", label: "Security & Alerts", icon: Settings },
  { to: "/support", label: "Help & Support", icon: HelpCircle },
];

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

const MobileNavDrawer = ({
  open,
  user,
  isLoggedIn,
  isLoggingOut,
  cartCount,
  wishlistCount,
  onClose,
  onSignOut,
}: MobileNavDrawerProps) => {
  const { pathname } = useLocation();

  // Lock body scroll and close on Escape
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  const isRouteActive = (to: string) =>
    pathname === to || (to === "/shop/products" && pathname.startsWith("/shop/product"));

  return (
    <div
      className={`fixed inset-0 z-[60] md:hidden ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* Plum-Tinted Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-[#2A111A]/55 backdrop-blur-xs transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Slide-Out App Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className={`fixed inset-y-0 left-0 z-10 flex w-[84%] max-w-[320px] flex-col border-r border-[#E6B2C3] bg-[#FFF5F8] text-[#3E2329] font-['Quicksand',sans-serif] shadow-[12px_0_40px_rgba(62,21,36,0.32)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Plum-Berry Brand & Profile Card */}
        <div className="bg-gradient-to-br from-[#461D2C] via-[#7E2A49] to-[#B8436A] px-4 pt-4 pb-5 text-white">
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/shop/home"
              onClick={onClose}
              className="flex items-center gap-2"
            >
              <span
                className="text-3xl tracking-wide text-[#FFF6F9] drop-shadow-xs"
                style={{
                  fontFamily:
                    "'Dancing Script', 'Brush Script MT', 'Caveat', cursive",
                }}
              >
                PikaPika.
              </span>
              <span className="rounded-full border border-white/25 bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#FFE6EE]">
                atelier
              </span>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="size-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-[#FFF5F8] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* User Quick Card or Sign-In Prompt */}
          {isLoggedIn ? (
            <Link
              to="/shop/profile"
              onClick={onClose}
              className="flex items-center justify-between gap-2.5 rounded-2xl bg-white/12 hover:bg-white/18 border border-white/20 p-2.5 backdrop-blur-sm transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar className="size-10 border-2 border-[#FFE6EE]/80 shadow-sm shrink-0">
                  <AvatarImage src={user?.avatar} alt={user?.full_name || "User"} />
                  <AvatarFallback className="bg-[#F8D7E3] text-[#46242E] text-xs font-bold">
                    {getInitials(user?.full_name) || (
                      <UserIcon className="w-4 h-4 text-[#9E385A]" />
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#FFF8FA] truncate">
                    {user?.full_name || "My Account"}
                  </p>
                  <p className="text-[10px] text-[#FFE6EE]/80 truncate">
                    {user?.email || "View profile & orders"}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#FFE6EE]/80 shrink-0" />
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth/login"
                onClick={onClose}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#FFF6F9] text-[#46242E] text-xs font-extrabold shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </Link>
              <Link
                to="/auth/register"
                onClick={onClose}
                className="flex-1 inline-flex items-center justify-center py-2 rounded-full bg-white/15 border border-white/30 text-[#FFF5F8] text-xs font-bold"
              >
                Join Free
              </Link>
            </div>
          )}
        </div>

        {/* Scrollable Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-3.5 space-y-4">
          {/* Quick Bag & Wishlist Tiles */}
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/shop/cart"
              onClick={onClose}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/75 px-3 py-2 text-xs font-bold text-[#3E2329] active:bg-[#F3CAD8]"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#B54368]" />
                Bag
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#C8557A] text-white text-[10px] leading-none">
                {cartCount}
              </span>
            </Link>

            <Link
              to="/shop/wishlist"
              onClick={onClose}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/75 px-3 py-2 text-xs font-bold text-[#3E2329] active:bg-[#F3CAD8]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#B54368]" />
                Saved
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-[10px] leading-none">
                {wishlistCount}
              </span>
            </Link>
          </div>

          {/* Explore Section */}
          <div>
            <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#8C5B6A]">
              Explore Boutique
            </p>
            <nav className="space-y-1">
              {SHOP_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
                      active
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                        : "text-[#4A2B33] hover:bg-[#FAE8EF]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          active ? "text-[#FF9EB8]" : "text-[#B54368]"
                        }`}
                      />
                      {item.label}
                    </span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 ${
                        active ? "text-[#FFE6EE]/80" : "text-[#C594A5]"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Account & Care Section */}
          <div>
            <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#8C5B6A]">
              Account & Care
            </p>
            <nav className="rounded-2xl border border-[#EBC1CF] bg-white/85 divide-y divide-[#EBC1CF]/70 overflow-hidden">
              {ACCOUNT_LINKS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={`flex items-center justify-between px-3 py-2.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#FAE8EF] text-[#9E385A]"
                        : "text-[#4A2B33] active:bg-[#FAE8EF]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-3.5 h-3.5 text-[#B54368]" />
                      {item.label}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#C594A5]" />
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sticky Bottom Footer */}
        <div className="border-t border-[#E8B8C8] bg-[#FAE8EF]/65 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {isLoggedIn ? (
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#DF9FB5] bg-[#FFF6F9] hover:bg-[#FCE2EB] text-xs font-bold text-[#9B274C] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isLoggingOut ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogOut className="w-3.5 h-3.5" />
              )}
              {isLoggingOut ? "Signing out..." : "Sign Out"}
            </button>
          ) : (
            <p className="text-center text-[11px] font-semibold text-[#754E59]">
              Free express shipping on orders above ₹1,499 ♡
            </p>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MobileNavDrawer;