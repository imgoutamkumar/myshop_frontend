import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Ticket,
  Users,
  Warehouse,
} from "lucide-react";

import AdminKpiGrid from "@/components/admin/dashboard/AdminKpiGrid";
import RevenueAnalyticsCard from "@/components/admin/dashboard/RevenueAnalyticsCard";
import WarehouseFulfillmentCard from "@/components/admin/dashboard/WarehouseFulfillmentCard";
import OperationsAlertPanel from "@/components/admin/dashboard/OperationsAlertPanel";
import AdminOrdersTable, {
  type OperationsTab,
} from "@/components/admin/dashboard/AdminOrdersTable";
import {
  MOCK_ADMIN_ORDERS,
  MOCK_ADMIN_RETURNS,
  MOCK_CHART_BY_RANGE,
  MOCK_KPI_BY_RANGE,
  MOCK_LOW_STOCK,
  MOCK_PAYMENT_SPLIT,
  MOCK_WAREHOUSES,
  type AdminOrderRow,
  type AdminOrderStatus,
  type AdminReturnRow,
  type AdminReturnStatus,
  type LowStockSku,
  type TimeframeKey,
} from "@/components/admin/types/adminDashboard";

const TIMEFRAME_OPTIONS: { key: TimeframeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
];

const QUICK_MODULES = [
  { to: "/admin/products", label: "Products", icon: Layers },
  { to: "/admin/warehouses", label: "Warehouses", icon: Warehouse },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/banners", label: "Banners", icon: ImageIcon },
];

function exportOrdersToCsv(orders: AdminOrderRow[]) {
  const headers = [
    "Order ID",
    "Customer",
    "Phone",
    "City",
    "Pincode",
    "Warehouse",
    "Payment",
    "Amount (INR)",
    "Status",
  ];
  const rows = orders.map((o) =>
    [
      o.id,
      o.customerName,
      o.customerPhone,
      o.city,
      o.pincode,
      o.warehouse,
      o.payment,
      o.total,
      o.status,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pikapika-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const AdminDashboard = () => {
  const [range, setRange] = useState<TimeframeKey>("7d");
  const [activeTab, setActiveTab] = useState<OperationsTab>("orders");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Swap with RTK Query hooks once Go admin endpoints are connected
  const [orders, setOrders] = useState<AdminOrderRow[]>(MOCK_ADMIN_ORDERS);
  const [returns, setReturns] = useState<AdminReturnRow[]>(MOCK_ADMIN_RETURNS);
  const [lowStock, setLowStock] = useState<LowStockSku[]>(MOCK_LOW_STOCK);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const baseKpi = MOCK_KPI_BY_RANGE[range];
  const liveKpi = {
    ...baseKpi,
    pendingDispatch: orders.filter(
      (o) => o.status === "Pending" || o.status === "Packed"
    ).length,
    pendingReturns: returns.filter((r) => r.status !== "Refunded").length,
    lowStockCount: lowStock.length,
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setToast("Dashboard metrics synced ✓");
    }, 500);
  };

  const handleJumpToTable = (tab: OperationsTab) => {
    setActiveTab(tab);
    document
      .getElementById("admin-operations-table")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAdvanceOrderStatus = (
    orderId: string,
    nextStatus: AdminOrderStatus
  ) => {
    // Wire RTK Query: updateAdminOrderStatus({ orderId, status: nextStatus })
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              rider:
                o.rider === "Unassigned" && nextStatus !== "Pending"
                  ? "Auto-Assigned Rider"
                  : o.rider,
            }
          : o
      )
    );
    setToast(`${orderId} marked as ${nextStatus} ✓`);
  };

  const handleAdvanceReturnStatus = (
    returnId: string,
    nextStatus: AdminReturnStatus
  ) => {
    // Wire RTK Query: updateReturnStatus({ returnId, status: nextStatus })
    setReturns((prev) =>
      prev.map((r) => (r.id === returnId ? { ...r, status: nextStatus } : r))
    );
    setToast(`${returnId} updated to ${nextStatus} ✓`);
  };

  const handleRestockSku = (sku: string) => {
    // Wire RTK Query: restockVariant({ sku, delta: 20 })
    setLowStock((prev) => prev.filter((item) => item.sku !== sku));
    setToast(`Added +20 units to ${sku} ✓`);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#F7D9E4] via-[#F4CEDC] to-[#F0C2D3] text-[#3E2329] font-['Quicksand',sans-serif] selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Subtle Executive Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 sm:py-4 space-y-3">
        {/* ==================== COMPACT EXECUTIVE HEADER ==================== */}
        <header className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_8px_24px_rgba(166,64,98,0.12)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-serif font-semibold text-[#3E2329] tracking-tight">
                    Store Command Center
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold text-emerald-800">
                    <span className="size-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    Live
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs font-medium text-[#754E59]">
                  Orders, nearest-warehouse routing, refunds & stock health
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Sync dashboard metrics"
                className="lg:hidden size-8 rounded-full bg-[#FAE8EF] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>
            </div>

            {/* Right Controls: Range Switcher + Export + Add Product */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full bg-[#FAE8EF] border border-[#E5B2C3] p-0.5">
                {TIMEFRAME_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setRange(opt.key)}
                    className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      range === opt.key
                        ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                        : "text-[#6E4450] hover:text-[#3E2329]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh metrics"
                className="hidden lg:inline-flex size-8 rounded-full bg-white hover:bg-[#FAE8EF] border border-[#E2ADC0] items-center justify-center text-[#5C3640] transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  exportOrdersToCsv(orders);
                  setToast("Orders CSV exported ✓");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#FAE8EF] border border-[#E2ADC0] text-[11px] sm:text-xs font-bold text-[#4A2B33] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#B54368]" />
                Export CSV
              </button>

              <Link
                to="/admin/products/new"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-[11px] sm:text-xs font-bold shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </Link>

              <Link
                to="/shop/home"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-[11px] font-bold transition-colors"
              >
                Store
                <ExternalLink className="w-3 h-3 text-[#FF9EB8]" />
              </Link>
            </div>
          </div>

          {/* Compact Admin Module Quick-Links */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 mt-2.5 border-t border-[#EBC1CF]/75">
            {QUICK_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAE8EF]/80 hover:bg-[#F3CAD8] border border-[#EBC1CF] text-[11px] font-bold text-[#5C3640] hover:text-[#3E2329] transition-colors"
                >
                  <Icon className="w-3 h-3 text-[#B54368]" />
                  {mod.label}
                </Link>
              );
            })}
          </div>
        </header>

        {/* ==================== 1. COMPACT 6-CARD KPI GRID ==================== */}
        <AdminKpiGrid metrics={liveKpi} onJumpTab={handleJumpToTable} />

        {/* ==================== 2. ANALYTICS + WAREHOUSES + ALERTS ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col">
            <RevenueAnalyticsCard
              points={MOCK_CHART_BY_RANGE[range]}
              paymentSplit={MOCK_PAYMENT_SPLIT}
            />
          </div>

          <div className="lg:col-span-4 xl:col-span-4 flex flex-col">
            <WarehouseFulfillmentCard
              warehouses={MOCK_WAREHOUSES}
              onDispatchAll={(hubName) =>
                setToast(`Nearest riders dispatched for ${hubName} ✓`)
              }
            />
          </div>

          <div className="lg:col-span-3 xl:col-span-3 flex flex-col">
            <OperationsAlertPanel
              lowStock={lowStock}
              pendingReturns={returns}
              onQuickRestock={handleRestockSku}
              onJumpTab={handleJumpToTable}
            />
          </div>
        </div>

        {/* ==================== 3. HIGH-DENSITY OPERATIONS TABLE ==================== */}
        <AdminOrdersTable
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          orders={orders}
          returns={returns}
          lowStock={lowStock}
          onAdvanceOrderStatus={handleAdvanceOrderStatus}
          onAdvanceReturnStatus={handleAdvanceReturnStatus}
          onRestockSku={handleRestockSku}
        />
      </div>
    </div>
  );
};

export default AdminDashboard;