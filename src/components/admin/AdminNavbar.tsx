import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  ChevronDown,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  User as UserIcon,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAdminPageTitle } from "@/components/admin/types/adminNav";
import type { AdminUserInfo } from "./AdminSidebar";

interface AdminNavbarProps {
  user: AdminUserInfo | null;
  isLoggingOut: boolean;
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

interface AdminAlertItem {
  id: string;
  title: string;
  meta: string;
  to: string;
  unread: boolean;
  tone: "stock" | "return" | "order";
}

const INITIAL_ALERTS: AdminAlertItem[] = [
  {
    id: "al-1",
    title: "Low stock: BB006-PNK-M (0 left)",
    meta: "Kolkata East Fulfillment · 8m ago",
    to: "/admin/dashboard",
    unread: true,
    tone: "stock",
  },
  {
    id: "al-2",
    title: "New return pickup · RET-2058",
    meta: "₹2,499 · Ranchi Hub · 24m ago",
    to: "/admin/returns",
    unread: true,
    tone: "return",
  },
  {
    id: "al-3",
    title: "COD Order ORD-9852 awaiting pack",
    meta: "Ranchi 834001 · 35m ago",
    to: "/admin/orders",
    unread: false,
    tone: "order",
  },
];

const getInitials = (name?: string) => {
  if (!name?.trim()) return "AD";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const AdminNavbar = ({
  user,
  isLoggingOut,
  onOpenMobileMenu,
  onSignOut,
}: AdminNavbarProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [alerts, setAlerts] = useState<AdminAlertItem[]>(INITIAL_ALERTS);

  const mobileInputRef = useRef<HTMLInputElement>(null);
  const alertsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const pageTitle = getAdminPageTitle(pathname);
  const unreadCount = alerts.filter((a) => a.unread).length;

  useEffect(() => {
    setAlertsOpen(false);
    setProfileOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileSearchOpen) mobileInputRef.current?.focus();
  }, [mobileSearchOpen]);

  // Close popovers on outside click or Escape
  useEffect(() => {
    if (!alertsOpen && !profileOpen) return;

    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (alertsOpen && alertsRef.current && !alertsRef.current.contains(target)) {
        setAlertsOpen(false);
      }
      if (
        profileOpen &&
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAlertsOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [alertsOpen, profileOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;

    // Smart jump: Order IDs go to Orders, Return IDs go to Returns, else Products
    if (/^ord-/i.test(cleaned)) {
      navigate(`/admin/orders?q=${encodeURIComponent(cleaned)}`);
    } else if (/^ret-/i.test(cleaned)) {
      navigate(`/admin/returns?q=${encodeURIComponent(cleaned)}`);
    } else {
      navigate(`/admin/products?q=${encodeURIComponent(cleaned)}`);
    }
    setMobileSearchOpen(false);
  };

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#E5B0C2] bg-[#FFF4F8]/95 backdrop-blur-xl text-[#3E2329] font-['Quicksand',sans-serif] shadow-[0_6px_20px_rgba(130,36,70,0.09)]">
      {/* Slim Plum-Berry Accent Line */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-gradient-to-r from-[#461D2C] via-[#B53F66] to-[#DF7699]"
      />

      <div className="flex h-13 sm:h-14 items-center justify-between gap-2 sm:gap-4 px-2.5 sm:px-5">
        {/* LEFT: Mobile Hamburger + Active Page Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open admin menu"
            className="lg:hidden size-8 sm:size-9 rounded-xl bg-[#FAE6EE] hover:bg-[#F3CAD8] border border-[#E5B2C3] flex items-center justify-center text-[#46242E] shrink-0 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="min-w-0 leading-tight">
            <div className="hidden sm:flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#9E385A]">
              <span>Admin</span>
              <span className="text-[#D293A8]">/</span>
              <span className="text-[#754E59] truncate">{pageTitle}</span>
            </div>
            <h2 className="text-sm sm:text-[15px] font-serif font-semibold text-[#3E2329] truncate">
              {pageTitle}
            </h2>
          </div>
        </div>

        {/* CENTER: Desktop Global Command Search */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-md relative group"
        >
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9E6B7B] group-focus-within:text-[#B54368] transition-colors"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU, product, ORD-9852, RET-..."
            aria-label="Global admin search"
            className="w-full h-9 pl-9 pr-20 rounded-full bg-white border border-[#E3B0C1] text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25 transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-[66px] top-1/2 -translate-y-1/2 text-[#9E7581] hover:text-[#3E2329] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-3.5 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-[11px] font-bold transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* RIGHT: Quick Actions, Alerts & Admin Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mobile Search Trigger */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label={mobileSearchOpen ? "Close search" : "Search admin"}
            className={`md:hidden size-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              mobileSearchOpen
                ? "bg-[#46242E] border-[#46242E] text-white"
                : "bg-white border-[#E5B2C3] text-[#5C3640]"
            }`}
          >
            {mobileSearchOpen ? (
              <X className="w-3.5 h-3.5" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Quick Add Product CTA */}
          <Link
            to="/admin/product/new"
            className="inline-flex items-center gap-1 h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-[11px] sm:text-xs font-bold shadow-xs active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Product</span>
          </Link>

          {/* Notifications Popover */}
          <div ref={alertsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setAlertsOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="Admin notifications"
              aria-expanded={alertsOpen}
              className={`relative size-8 sm:size-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                alertsOpen
                  ? "bg-[#46242E] border-[#46242E] text-white"
                  : "bg-white hover:bg-[#FAE8EF] border-[#E5B2C3] text-[#5C3640]"
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C8557A] px-1 text-[9px] font-extrabold text-white ring-2 ring-[#FFF4F8]">
                  {unreadCount}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border border-[#E5B0C2] bg-[#FFF6F9] shadow-[0_16px_40px_rgba(62,21,36,0.22)] overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#EBC1CF] bg-[#FAE8EF]/70">
                  <span className="text-xs font-extrabold text-[#3E2329]">
                    Operations Alerts ({unreadCount})
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9E385A] hover:underline cursor-pointer"
                    >
                      <CheckCheck className="w-3 h-3" />
                      Mark read
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#EBC1CF]/75 max-h-72 overflow-y-auto">
                  {alerts.map((alert) => {
                    const Icon =
                      alert.tone === "stock"
                        ? AlertTriangle
                        : alert.tone === "return"
                        ? RotateCcw
                        : Package;
                    return (
                      <Link
                        key={alert.id}
                        to={alert.to}
                        onClick={() => {
                          setAlerts((prev) =>
                            prev.map((a) =>
                              a.id === alert.id ? { ...a, unread: false } : a
                            )
                          );
                          setAlertsOpen(false);
                        }}
                        className={`flex items-start gap-2.5 px-3.5 py-2.5 hover:bg-[#FAE8EF]/65 transition-colors ${
                          alert.unread ? "bg-white" : "bg-transparent opacity-80"
                        }`}
                      >
                        <span
                          className={`mt-0.5 size-7 rounded-lg flex items-center justify-center shrink-0 ${
                            alert.tone === "stock"
                              ? "bg-rose-100 text-rose-700"
                              : alert.tone === "return"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-[#FAE8EF] text-[#B54368]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#3E2329] leading-snug">
                            {alert.title}
                          </p>
                          <p className="text-[10px] font-semibold text-[#754E59] mt-0.5">
                            {alert.meta}
                          </p>
                        </div>
                        {alert.unread && (
                          <span className="mt-1.5 size-2 rounded-full bg-[#C8557A] shrink-0" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setAlertsOpen(false);
              }}
              aria-label="Admin account menu"
              aria-expanded={profileOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E3ACBF] bg-white hover:bg-[#FAE8EF] p-0.5 sm:pr-2.5 transition-colors cursor-pointer"
            >
              <Avatar className="size-7 sm:size-8 border border-[#E5B2C3]">
                <AvatarImage src={user?.avatar} alt={user?.full_name || "Admin"} />
                <AvatarFallback className="bg-[#46242E] text-[#FFF5F8] text-[10px] font-bold">
                  {getInitials(user?.full_name)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden xl:inline max-w-[90px] truncate text-xs font-bold text-[#3E2329]">
                {user?.full_name?.split(" ")[0] || "Admin"}
              </span>
              <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#8C5B6A]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5B0C2] bg-[#FFF6F9] shadow-[0_16px_40px_rgba(62,21,36,0.22)] overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3.5 py-2.5 border-b border-[#EBC1CF] bg-[#FAE8EF]/65">
                  <p className="text-xs font-extrabold text-[#3E2329] truncate">
                    {user?.full_name || "Admin Manager"}
                  </p>
                  <p className="text-[10px] font-semibold text-[#754E59] truncate">
                    {user?.email || "admin@pikapika.in"}
                  </p>
                </div>

                <div className="p-1.5 space-y-0.5 text-xs font-bold text-[#4A2B33]">
                  <Link
                    to={user?.id ? `/admin/profile/${user.id}` : "/admin/dashboard"}
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-[#FAE8EF]"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-[#B54368]" />
                    My Profile
                  </Link>
                  <Link
                    to="/admin/settings"
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-[#FAE8EF]"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#B54368]" />
                    Store Settings
                  </Link>
                  <Link
                    to="/shop/home"
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-[#FAE8EF]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#B54368]" />
                    View Storefront
                  </Link>

                  <div className="my-1 border-t border-dashed border-[#E5B3C3]" />

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={onSignOut}
                    className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-[#9B274C] hover:bg-rose-50 cursor-pointer disabled:opacity-55"
                  >
                    {isLoggingOut ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LogOut className="w-3.5 h-3.5" />
                    )}
                    {isLoggingOut ? "Signing out..." : "Sign Out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search Strip */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-200 bg-[#FFF4F8] ${
          mobileSearchOpen
            ? "max-h-16 border-t border-[#EBC1CF]"
            : "max-h-0"
        }`}
      >
        <form onSubmit={handleSearch} className="px-2.5 py-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={mobileInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKU, product, ORD-..."
              className="w-full h-9 pl-9 pr-16 rounded-full bg-white border border-[#E2ADC0] text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:border-[#C8557A]"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-3 rounded-full bg-[#46242E] text-[#FFF5F8] text-[11px] font-bold cursor-pointer"
            >
              Go
            </button>
          </div>
        </form>
      </div>
    </header>
  );
};

export default AdminNavbar;