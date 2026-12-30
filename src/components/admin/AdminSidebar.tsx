import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ExternalLink,
  Loader2,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ADMIN_NAV_GROUPS } from "@/components/admin/types/adminNav";

export interface AdminUserInfo {
  id?: string;
  full_name?: string;
  email?: string;
  avatar?: string;
  role?: string;
}

interface AdminSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  user: AdminUserInfo | null;
  isLoggingOut: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onSignOut: () => void;
}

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

const AdminSidebar = ({
  collapsed,
  mobileOpen,
  user,
  isLoggingOut,
  onToggleCollapse,
  onCloseMobile,
  onSignOut,
}: AdminSidebarProps) => {
  const { pathname } = useLocation();

  // Close mobile drawer on route change
  useEffect(() => {
    onCloseMobile();
  }, [pathname, onCloseMobile]);

  // Lock body scroll & handle Escape on mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, onCloseMobile]);

  const isActiveRoute = (url: string) => {
    if (url === "/admin/product/new") {
      return pathname === "/admin/product/new" || pathname === "/admin/products/new";
    }
    return pathname === url;
  };

  const renderSidebarInner = (isMobileDrawer: boolean) => {
    const compact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-gradient-to-b from-[#3A1925] via-[#46202E] to-[#341621] text-[#FCEBF1] font-['Quicksand',sans-serif] select-none">
        {/* Top Brand Row */}
        <div
          className={`flex h-14 sm:h-15 items-center border-b border-white/10 shrink-0 ${
            compact ? "justify-center px-2" : "justify-between px-3.5"
          }`}
        >
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-2 min-w-0 focus:outline-none"
          >
            <div className="size-8 rounded-xl bg-gradient-to-br from-[#D96B8F] to-[#9E3256] border border-white/20 flex items-center justify-center shadow-sm shrink-0">
              <span
                className="text-lg font-bold text-white leading-none"
                style={{ fontFamily: "'Dancing Script', cursive" }}
              >
                P.
              </span>
            </div>

            {!compact && (
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-xl font-semibold tracking-wide text-[#FFF6F9] leading-none"
                    style={{ fontFamily: "'Dancing Script', cursive" }}
                  >
                    PikaPika.
                  </span>
                  <span className="rounded-full bg-[#C8557A]/30 border border-[#E592AF]/40 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-widest text-[#FFD6E4]">
                    Admin
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-[#DFA8BA] truncate">
                  Boutique Command
                </p>
              </div>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close admin sidebar"
              className="size-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#FFE6EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !compact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="size-7 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#E6B2C3] hover:text-white transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed on desktop */}
        {compact && (
          <div className="flex justify-center py-2 border-b border-white/10">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="size-8 rounded-lg bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#E6B2C3] hover:text-white transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav
          aria-label="Admin navigation"
          className="flex-1 overflow-y-auto px-2 py-2.5 space-y-3.5 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15"
        >
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!compact && (
                <p className="px-2.5 pb-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#C88EA3]">
                  {group.label}
                </p>
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(item.url);

                  return (
                    <Link
                      key={item.url}
                      to={item.url}
                      title={compact ? item.title : undefined}
                      className={`group relative flex items-center rounded-xl transition-all ${
                        compact
                          ? "justify-center p-2.5"
                          : "justify-between gap-2 px-2.5 py-2"
                      } ${
                        active
                          ? "bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white shadow-[0_6px_16px_rgba(200,85,122,0.35)]"
                          : "text-[#F2D5DF]/85 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active
                              ? "text-white"
                              : "text-[#E29BB3] group-hover:text-white"
                          }`}
                        />
                        {!compact && (
                          <span className="text-xs font-bold truncate">
                            {item.title}
                          </span>
                        )}
                      </span>

                      {!compact && item.badge && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold leading-none ${
                            active
                              ? "bg-white/25 text-white"
                              : "bg-[#C8557A]/35 text-[#FFD6E4]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {compact && item.badge && (
                        <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#FF8FB1]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Store Shortcut + Admin Profile Footer */}
        <div className="border-t border-white/10 p-2.5 space-y-2 shrink-0 bg-[#2C111B]/55">
          {!compact && (
            <Link
              to="/shop/home"
              className="flex items-center justify-between gap-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 px-2.5 py-1.5 text-[11px] font-bold text-[#FFE6EE] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Storefront
              </span>
              <ExternalLink className="w-3 h-3 text-[#FF9EB8]" />
            </Link>
          )}

          <div
            className={`flex items-center rounded-xl bg-white/6 border border-white/10 p-1.5 ${
              compact ? "justify-center" : "justify-between gap-2"
            }`}
          >
            <Link
              to={user?.id ? `/admin/profile/${user.id}` : "/admin/dashboard"}
              title={compact ? user?.full_name || "Admin Profile" : undefined}
              className="flex items-center gap-2 min-w-0"
            >
              <Avatar className="size-8 border border-[#E59BB5]/60 shrink-0">
                <AvatarImage src={user?.avatar} alt={user?.full_name || "Admin"} />
                <AvatarFallback className="bg-[#C8557A] text-white text-[11px] font-bold">
                  {getInitials(user?.full_name) || (
                    <UserIcon className="w-3.5 h-3.5" />
                  )}
                </AvatarFallback>
              </Avatar>

              {!compact && (
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-bold text-[#FFF6F9] truncate flex items-center gap-1">
                    {user?.full_name || "Admin Manager"}
                    <ShieldCheck className="w-3 h-3 text-[#FF9EB8] shrink-0" />
                  </p>
                  <p className="text-[10px] text-[#D8A3B5] truncate">
                    {user?.email || "admin@pikapika.in"}
                  </p>
                </div>
              )}
            </Link>

            {!compact && (
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={onSignOut}
                title="Sign out"
                aria-label="Sign out"
                className="size-7 rounded-lg hover:bg-rose-500/25 text-[#F0B4C8] hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isLoggingOut ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block h-full shrink-0 border-r border-[#5D2B3D] shadow-[6px_0_24px_rgba(48,16,28,0.22)] transition-[width] duration-250 ease-out ${
          collapsed ? "w-[68px]" : "w-[236px]"
        }`}
      >
        {renderSidebarInner(false)}
      </aside>

      {/* Mobile / Tablet Slide-Out Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={`fixed inset-0 bg-[#240D15]/60 backdrop-blur-xs transition-opacity duration-250 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
          className={`fixed inset-y-0 left-0 z-10 w-[82%] max-w-[276px] border-r border-[#5D2B3D] shadow-2xl transition-transform duration-250 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {renderSidebarInner(true)}
        </aside>
      </div>
    </>
  );
};

export default AdminSidebar;