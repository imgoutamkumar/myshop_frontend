import {
  BarChart3,
  Headphones,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  PlusCircle,
  RotateCcw,
  Settings,
  ShoppingBag,
  Ticket,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: string;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
      { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Catalog & Stock",
    items: [
      { title: "Products", url: "/admin/products", icon: Package },
      { title: "Add Product", url: "/admin/product/new", icon: PlusCircle },
      {
        title: "Warehouses",
        url: "/admin/warehouses",
        icon: Warehouse,
        badge: "3",
      },
    ],
  },
  {
    label: "Fulfillment",
    items: [
      {
        title: "Orders",
        url: "/admin/orders",
        icon: ShoppingBag,
        badge: "14",
      },
      {
        title: "Returns & Refunds",
        url: "/admin/returns",
        icon: RotateCcw,
        badge: "5",
      },
      { title: "Support Tickets", url: "/admin/support", icon: Headphones },
    ],
  },
  {
    label: "Growth & Store",
    items: [
      { title: "Customers", url: "/admin/customers", icon: Users },
      { title: "Coupons", url: "/admin/coupons", icon: Ticket },
      { title: "Banners", url: "/admin/banners", icon: ImageIcon },
      { title: "Settings", url: "/admin/settings", icon: Settings },
    ],
  },
];

export const ADMIN_ROUTE_TITLES: Record<string, string> = {
  "/admin/dashboard": "Store Command Center",
  "/admin/analytics": "Revenue Analytics",
  "/admin/products": "Catalog & Inventory",
  "/admin/product/new": "Create New Product",
  "/admin/products/new": "Create New Product",
  "/admin/warehouses": "Warehouse Hubs & Riders",
  "/admin/orders": "Order Fulfillment",
  "/admin/returns": "Returns & Refunds",
  "/admin/support": "Customer Support",
  "/admin/customers": "Customers",
  "/admin/coupons": "Coupons & Credits",
  "/admin/banners": "Storefront Banners",
  "/admin/settings": "Admin Settings",
};

export function getAdminPageTitle(pathname: string): string {
  if (ADMIN_ROUTE_TITLES[pathname]) return ADMIN_ROUTE_TITLES[pathname];
  if (pathname.startsWith("/admin/profile")) return "Admin Profile";
  if (pathname.startsWith("/admin/product")) return "Product Editor";
  return "Admin Workspace";
}