import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Bell,
  CheckCheck,
  Heart,
  LogIn,
  Menu,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLogoutMutation } from "@/redux/services/authApi";
import { baseApi } from "@/redux/services/baseApi";
import { useGetCartQuery } from "@/redux/services/cartApi";
import { useGetWishlistQuery } from "@/redux/services/wishlistApi";
import {
  useGetMyNotificationsQuery,
  useMarkNotificationsReadMutation,
} from "@/redux/services/ordersApi";
import { logout as logoutAction } from "@/redux/slices/authSlice";
import MobileNavDrawer, {
  type NavbarUser,
} from "./navbar/MobileNavDrawer";

interface NavbarProps {
  /** Optional overrides; defaults to live RTK Query counts when signed in */
  cartCount?: number;
  wishlistCount?: number;
}

interface NotificationItem {
  ID?: string;
  id?: string;
  Title?: string;
  title?: string;
  Message?: string;
  message?: string;
  IsRead?: boolean;
  is_read?: boolean;
  CreatedAt?: string;
  created_at?: string;
}

const DESKTOP_LINKS = [
  { to: "/shop/home", label: "Home" },
  { to: "/shop/products", label: "Products" },
  { to: "/shop/collections", label: "Collections" },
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

const Navbar = ({
  cartCount: cartCountProp,
  wishlistCount: wishlistCountProp,
}: NavbarProps) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const auth = useSelector(
    (state: { auth?: { token?: string | null; user?: NavbarUser | null } }) =>
      state.auth
  );
  const isLoggedIn = Boolean(auth?.token);
  const currentUser = auth?.user ?? null;

  // Live RTK Query badges (skipped automatically for guests)
  const { data: cartData } = useGetCartQuery(undefined, { skip: !isLoggedIn });
  const { data: wishlistData } = useGetWishlistQuery(undefined, {
    skip: !isLoggedIn,
  });
  const { data: notifData } = useGetMyNotificationsQuery(undefined, {
    skip: !isLoggedIn,
    pollingInterval: 60000,
  });

  const [markNotificationsRead, { isLoading: isMarkingRead }] =
    useMarkNotificationsReadMutation();
  const [logoutMutation, { isLoading: isLoggingOut }] = useLogoutMutation();

  const cartCount =
    cartCountProp ?? (isLoggedIn ? cartData?.summary?.total_items ?? 0 : 0);
  const wishlistCount =
    wishlistCountProp ?? (isLoggedIn ? wishlistData?.total ?? 0 : 0);
  const notifications: NotificationItem[] = notifData?.notifications ?? [];
  const unreadCount = isLoggedIn ? notifData?.unread_count ?? 0 : 0;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  // Close menus on route navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setIsNotifOpen(false);
  }, [location.pathname]);

  // Subtle shadow depth on scroll
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-focus mobile search bar when expanded
  useEffect(() => {
    if (isSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [isSearchOpen]);

  // Close notifications dropdown on outside click
  useEffect(() => {
    if (!isNotifOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotifOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) {
      navigate("/shop/products");
    } else {
      navigate(`/shop/products?q=${encodeURIComponent(cleaned)}`);
    }
    setIsSearchOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Clear local session even if backend token expired
    } finally {
      dispatch(logoutAction());
      dispatch(baseApi.util.resetApiState());
      setIsMobileMenuOpen(false);
      setIsNotifOpen(false);
      navigate("/auth/login", { replace: true });
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || isMarkingRead) return;
    try {
      await markNotificationsRead().unwrap();
    } catch {
      // Ignore transient network errors
    }
  };

  const handleNotifClick = async (item: NotificationItem) => {
    const id = item.ID ?? item.id;
    const isRead = Boolean(item.IsRead ?? item.is_read);
    if (id && !isRead) {
      try {
        await markNotificationsRead(id).unwrap();
      } catch {
        // Continue navigation even if mark-read fails
      }
    }
    setIsNotifOpen(false);
    navigate("/shop/orders");
  };

  const isRouteActive = (to: string) =>
    location.pathname === to ||
    (to === "/shop/products" && location.pathname.startsWith("/shop/product"));

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full font-['Quicksand',sans-serif] text-[#3E2329] transition-all duration-300 ${
          isScrolled
            ? "bg-[#FDECF2]/95 border-b border-[#E3ACBF] shadow-[0_10px_30px_rgba(130,36,70,0.14)] backdrop-blur-xl"
            : "bg-[#FFF4F8]/90 border-b border-[#EBC1CF]/90 backdrop-blur-lg"
        }`}
      >
        {/* Top Plum-Berry Couture Accent Strip */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#4A1F2E] via-[#A63A5D] to-[#D96B8F]"
        />

        <div className="mx-auto flex h-14 sm:h-16 lg:h-[72px] max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-2.5 sm:px-6 lg:px-8">
          {/* LEFT: Hamburger + Brand + Desktop Links */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-8 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMobileMenuOpen}
              className="md:hidden size-9 rounded-full bg-[#FAE6EE] hover:bg-[#F3CAD8] border border-[#E5B2C3] flex items-center justify-center text-[#4A2B33] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <Link
              to="/shop/home"
              className="group flex items-center gap-1.5 shrink-0 focus:outline-none"
            >
              <span
                className="text-[1.75rem] sm:text-3xl font-semibold tracking-tight text-[#46212C] group-hover:text-[#9E3558] transition-colors leading-none"
                style={{
                  fontFamily:
                    "'Dancing Script', 'Brush Script MT', 'Caveat', cursive",
                }}
              >
                PikaPika.
              </span>
              <span className="hidden xl:inline-flex items-center rounded-full border border-[#E5AEC0] bg-[#FAE1EA] px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#9E385A]">
                ✿ crochet
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1 rounded-full bg-[#FAE6EE]/80 border border-[#E8B8C8]/80 p-1"
            >
              {DESKTOP_LINKS.map((link) => {
                const active = isRouteActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`px-3.5 lg:px-4 py-1.5 rounded-full text-xs lg:text-[13px] font-bold transition-all ${
                      active
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                        : "text-[#6E4450] hover:text-[#3E2329] hover:bg-[#FFF6F9]/80"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* MIDDLE: Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex flex-1 max-w-md mx-4 relative group"
          >
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E6B7B] group-focus-within:text-[#B54368] transition-colors"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search crochet bags, plushies, flowers, tops..."
              aria-label="Search crochet products"
              className="w-full h-10 pl-10 pr-9 rounded-full bg-[#FFF9FB] border border-[#E3B0C1] text-xs xl:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] shadow-xs focus:bg-white focus:outline-none focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E7581] hover:text-[#3E2329] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* RIGHT: Action Icons, Notifications & Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Mobile / Tablet Search Toggle */}
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label={isSearchOpen ? "Close search" : "Search products"}
              aria-expanded={isSearchOpen}
              className={`lg:hidden size-9 sm:size-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                isSearchOpen
                  ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8]"
                  : "bg-[#FFF9FB] border-[#E5B2C3] text-[#5C3640] hover:bg-[#FAE6EE]"
              }`}
            >
              {isSearchOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>

            {/* In-App Notifications Bell (Logged-In Users) */}
            {isLoggedIn && (
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsNotifOpen((prev) => !prev)}
                  aria-label="Order notifications"
                  aria-expanded={isNotifOpen}
                  className={`relative size-9 sm:size-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                    isNotifOpen
                      ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8]"
                      : "bg-[#FFF9FB] border-[#E5B2C3] text-[#5C3640] hover:bg-[#FAE6EE] hover:text-[#B54368]"
                  }`}
                >
                  <Bell className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C8557A] px-1 text-[9px] font-extrabold text-white ring-2 ring-[#FFF4F8]">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border border-[#E5B2C3] bg-[#FFF6F9] shadow-[0_18px_42px_rgba(130,36,70,0.22)] overflow-hidden z-50">
                    <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#EBC1CF] bg-[#FAE8EF]/70">
                      <span className="text-xs font-extrabold text-[#3E2329]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          disabled={isMarkingRead}
                          onClick={handleMarkAllRead}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9E385A] hover:text-[#46242E] cursor-pointer disabled:opacity-50"
                        >
                          <CheckCheck className="w-3 h-3" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-[#F0CBD8]/70">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs font-medium text-[#8C6570]">
                          No order updates yet.
                        </p>
                      ) : (
                        notifications.slice(0, 8).map((item, idx) => {
                          const id = item.ID ?? item.id ?? String(idx);
                          const isRead = Boolean(item.IsRead ?? item.is_read);
                          const title =
                            item.Title ?? item.title ?? "Order Update";
                          const msg = item.Message ?? item.message ?? "";
                          const created = item.CreatedAt ?? item.created_at;

                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => handleNotifClick(item)}
                              className={`w-full text-left px-3.5 py-2.5 transition-colors hover:bg-[#FAE8EF]/65 cursor-pointer ${
                                !isRead ? "bg-white" : "bg-transparent opacity-80"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-bold text-[#3E2329] leading-snug">
                                  {title}
                                </span>
                                {!isRead && (
                                  <span className="mt-1 size-2 rounded-full bg-[#C8557A] shrink-0" />
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#6E4D55] line-clamp-2">
                                {msg}
                              </p>
                              {created && (
                                <span className="mt-1 block text-[10px] font-semibold text-[#9E7581]">
                                  {new Date(created).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist */}
            <Link
              to="/shop/wishlist"
              aria-label="Saved Wishlist"
              className={`relative size-9 sm:size-10 rounded-full border flex items-center justify-center transition-all ${
                location.pathname === "/shop/wishlist"
                  ? "bg-[#46242E] border-[#46242E] text-[#FF9EB8]"
                  : "bg-[#FFF9FB] border-[#E5B2C3] text-[#5C3640] hover:bg-[#FAE6EE] hover:text-[#B54368]"
              }`}
            >
              <Heart className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#46242E] px-1 text-[9px] font-extrabold text-[#FFF5F8] ring-2 ring-[#FFF4F8]">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Bag */}
            <Link
              to="/shop/cart"
              aria-label="Shopping Bag"
              className={`relative size-9 sm:size-10 rounded-full border flex items-center justify-center transition-all ${
                location.pathname === "/shop/cart"
                  ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8]"
                  : "bg-[#FFF9FB] border-[#E5B2C3] text-[#5C3640] hover:bg-[#FAE6EE] hover:text-[#B54368]"
              }`}
            >
              <ShoppingBag className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] px-1 text-[9px] font-extrabold text-white ring-2 ring-[#FFF4F8]">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* Subtle Divider (Tablet/Desktop) */}
            <div
              aria-hidden="true"
              className="hidden sm:block h-6 w-px bg-[#E5B2C3]/90 mx-0.5"
            />

            {/* Profile Avatar / Sign In CTA */}
            {isLoggedIn ? (
              <Link
                to="/shop/profile"
                aria-label="My Account"
                className="inline-flex items-center gap-2 rounded-full border border-[#E3ACBF] bg-[#FFF9FB] hover:bg-[#FAE6EE] p-0.5 sm:pr-3 transition-all shadow-xs"
              >
                <Avatar className="size-8 sm:size-8 border border-[#E5B2C3]">
                  <AvatarImage
                    src={currentUser?.avatar}
                    alt={currentUser?.fullname || "Profile"}
                  />
                  <AvatarFallback className="bg-gradient-to-br from-[#F7D7E3] to-[#E5A7BC] text-[#46242E] text-[11px] font-bold">
                    {getInitials(currentUser?.fullname) || (
                      <UserIcon className="w-3.5 h-3.5 text-[#9E385A]" />
                    )}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline max-w-[90px] truncate text-xs font-bold text-[#3E2329]">
                  {currentUser?.fullname?.split(" ")[0] || "Account"}
                </span>
              </Link>
            ) : (
              <Link
                to="/auth/login"
                className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-[11px] sm:text-xs font-bold shadow-sm active:scale-95 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Mobile / Tablet Search Drawer */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-250 ease-out bg-[#FFF4F8] ${
            isSearchOpen
              ? "max-h-20 border-t border-[#E8B8C8]/80 opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <form onSubmit={handleSearchSubmit} className="px-3 py-2.5 sm:px-6">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E385A]"
              />
              <input
                ref={mobileSearchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search crochet bags, plushies, flowers..."
                aria-label="Search crochet products"
                className="w-full h-10 pl-10 pr-20 rounded-full bg-white border border-[#E2ADC0] text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-[11px] font-bold cursor-pointer"
              >
                Go
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Mobile Slide-Out Hamburger Drawer */}
      <MobileNavDrawer
        open={isMobileMenuOpen}
        user={currentUser}
        isLoggedIn={isLoggedIn}
        isLoggingOut={isLoggingOut}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onClose={() => setIsMobileMenuOpen(false)}
        onSignOut={handleSignOut}
      />
    </>
  );
};

export default Navbar;