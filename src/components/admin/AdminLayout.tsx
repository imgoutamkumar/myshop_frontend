import { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { useLogoutMutation } from "@/redux/services/authApi";
import { logout as logoutAction } from "@/redux/slices/authSlice";
import AdminSidebar, { type AdminUserInfo } from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

const SIDEBAR_STORAGE_KEY = "pikapika_admin_sidebar_collapsed";

const AdminLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const currentUser = useSelector(
    (state: { auth?: { user?: AdminUserInfo | null } }) =>
      state.auth?.user ?? null
  );

  const [logoutMutation, { isLoading: isLoggingOut }] = useLogoutMutation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed));
    } catch {
      // Storage unavailable
    }
  }, [sidebarCollapsed]);

  const handleCloseMobile = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleSignOut = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Clear local session even if backend token already expired
    } finally {
      dispatch(logoutAction());
      setMobileMenuOpen(false);
      navigate("/auth/login", { replace: true });
    }
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#F7D9E4] via-[#F4CEDC] to-[#F0C2D3] text-[#3E2329]">
      {/* Left Deep Plum-Cocoa Navigation Sidebar */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        user={currentUser}
        isLoggingOut={isLoggingOut}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={handleCloseMobile}
        onSignOut={handleSignOut}
      />

      {/* Right Main Column */}
      <div className="flex flex-1 flex-col min-w-0 h-[100dvh] overflow-hidden">
        <AdminNavbar
          user={currentUser}
          isLoggingOut={isLoggingOut}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={handleSignOut}
        />

        {/* Flush scrollable canvas — child pages control their own tight inner padding */}
        <div className="flex-1 w-full overflow-y-auto overflow-x-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;