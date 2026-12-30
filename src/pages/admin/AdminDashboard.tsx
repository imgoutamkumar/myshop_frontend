import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Loader2,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Ticket,
  TrendingUp,
  Users,
  Warehouse,
} from "lucide-react";

import { formatINR } from "@/components/admin/types/adminDashboard";
import {
  useAdjustVariantStockMutation,
  useApproveReturnPickupMutation,
  useDispatchOrderPickupMutation,
  useGetAdminOrdersQuery,
  useGetAdminReturnsQuery,
  useGetAdminWarehousesQuery,
  useGetLowStockVariantsQuery,
} from "@/redux/services/adminApi";

type RangeKey = "today" | "7d" | "30d" | "90d";
type ActiveTab = "orders" | "returns" | "stock";

const TIMEFRAME_OPTIONS: { key: RangeKey; label: string; days: number }[] = [
  { key: "today", label: "Today", days: 1 },
  { key: "7d", label: "7D", days: 7 },
  { key: "30d", label: "30D", days: 30 },
  { key: "90d", label: "90D", days: 90 },
];

const QUICK_MODULES = [
  { to: "/admin/products", label: "Products", icon: Layers },
  { to: "/admin/orders", label: "Orders", icon: PackageCheck },
  { to: "/admin/returns", label: "Returns", icon: RotateCcw },
  { to: "/admin/warehouses", label: "Warehouses", icon: Warehouse },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/banners", label: "Banners", icon: ImageIcon },
];

/** Prevents CSV spreadsheet formula injection (=, +, -, @) */
function safeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const escaped = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${escaped.replace(/"/g, '""')}"`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function exportOrdersCsv(orders: any[]) {
  const headers = ["Order Number", "Payment", "Amount (INR)", "Status", "Date"];
  const rows = orders.map((o) =>
    [
      o.OrderNumber ?? o.ID,
      String(o.PaymentMethod ?? "").toUpperCase(),
      Math.round(Number(o.TotalAmount ?? 0) / 100),
      o.Status,
      o.CreatedAt ? new Date(o.CreatedAt).toLocaleString("en-IN") : "",
    ]
      .map(safeCsvCell)
      .join(",")
  );
  const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pikapika-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const AdminDashboard = () => {
  const [range, setRange] = useState<RangeKey>("7d");
  const [activeTab, setActiveTab] = useState<ActiveTab>("orders");
  const [toast, setToast] = useState<string | null>(null);

  const {
    data: ordersData,
    isLoading: isOrdersLoading,
    isFetching: isOrdersFetching,
    refetch: refetchOrders,
  } = useGetAdminOrdersQuery({ limit: 100 });
  const {
    data: returnsData,
    isFetching: isReturnsFetching,
    refetch: refetchReturns,
  } = useGetAdminReturnsQuery({ limit: 50 });
  const {
    data: lowStock = [],
    isFetching: isStockFetching,
    refetch: refetchStock,
  } = useGetLowStockVariantsQuery({ threshold: 5, limit: 25 });
  const { data: warehouses = [], refetch: refetchWarehouses } =
    useGetAdminWarehousesQuery();

  const [dispatchOrderPickup] = useDispatchOrderPickupMutation();
  const [approveReturnPickup] = useApproveReturnPickupMutation();
  const [adjustVariantStock] = useAdjustVariantStockMutation();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const allOrders = ordersData?.orders ?? [];
  const allReturns = returnsData?.returns ?? [];

  // Filter orders to the selected timeframe window
  const windowedOrders = useMemo(() => {
    const days = TIMEFRAME_OPTIONS.find((o) => o.key === range)?.days ?? 7;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return allOrders.filter((o) => {
      const ts = new Date(o.CreatedAt ?? o.created_at ?? 0).getTime();
      return ts >= cutoff;
    });
  }, [allOrders, range]);

  const metrics = useMemo(() => {
    const valid = windowedOrders.filter(
      (o) => String(o.Status ?? "").toLowerCase() !== "cancelled"
    );
    const revenue = Math.round(
      valid.reduce((s, o) => s + Number(o.TotalAmount ?? 0), 0) / 100
    );
    const codOrders = valid.filter(
      (o) => String(o.PaymentMethod ?? "").toLowerCase() === "cod"
    ).length;
    const prepaidOrders = valid.length - codOrders;
    const aov = valid.length > 0 ? Math.round(revenue / valid.length) : 0;

    const pendingDispatch = allOrders.filter((o) => {
      const st = String(o.Status ?? "").toLowerCase();
      const hasAwb = Boolean(o.Shipments?.[0]?.AWBCode);
      return (
        !hasAwb &&
        (st === "paid" ||
          (st === "pending" && String(o.PaymentMethod).toLowerCase() === "cod"))
      );
    }).length;

    const pendingReturns = allReturns.filter((r) => {
      const st = String(r.Status ?? r.status ?? "").toLowerCase();
      return st !== "refunded" && st !== "cancelled" && st !== "rejected";
    }).length;

    return {
      revenue,
      ordersCount: valid.length,
      aov,
      codOrders,
      prepaidOrders,
      prepaidPct:
        valid.length > 0 ? Math.round((prepaidOrders / valid.length) * 100) : 0,
      pendingDispatch,
      pendingReturns,
      lowStockCount: lowStock.length,
    };
  }, [windowedOrders, allOrders, allReturns, lowStock.length]);

  const isRefreshing = isOrdersFetching || isReturnsFetching || isStockFetching;

  const handleRefresh = () => {
    void Promise.all([
      refetchOrders(),
      refetchReturns(),
      refetchStock(),
      refetchWarehouses(),
    ]);
    setToast("Live store metrics synced ✓");
  };

  const handleDispatchOrder = async (orderId: string) => {
    try {
      await dispatchOrderPickup(orderId).unwrap();
      setToast("Shiprocket pickup scheduled ✓");
    } catch {
      setToast("Shiprocket dispatch failed — verify warehouse setup.");
    }
  };

  const handleApproveReturn = async (returnId: string) => {
    try {
      await approveReturnPickup(returnId).unwrap();
      setToast("Reverse pickup scheduled ✓");
    } catch {
      setToast("Could not approve reverse pickup.");
    }
  };

  const handleRestock = async (variantId: string, sku: string) => {
    try {
      await adjustVariantStock({ variantId, delta: 10 }).unwrap();
      setToast(`Added +10 units to ${sku} ✓`);
    } catch {
      setToast("Could not update stock.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#F7D9E4] via-[#F4CEDC] to-[#F0C2D3] text-[#3E2329] font-['Quicksand',sans-serif]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 sm:py-4 space-y-3">
        {/* ==================== HEADER ==================== */}
        <header className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_8px_24px_rgba(166,64,98,0.12)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-serif font-semibold text-[#3E2329]">
                  Store Command Center
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold text-emerald-800">
                  <span className="size-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-medium text-[#754E59]">
                Real-time orders, Shiprocket pickups, returns &amp; handmade batch stock
              </p>
            </div>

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
                className="size-8 rounded-full bg-white hover:bg-[#FAE8EF] border border-[#E2ADC0] inline-flex items-center justify-center text-[#5C3640] cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  exportOrdersCsv(windowedOrders);
                  setToast("Orders CSV exported ✓");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#FAE8EF] border border-[#E2ADC0] text-[11px] sm:text-xs font-bold text-[#4A2B33] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#B54368]" />
                Export CSV
              </button>

              <Link
                to="/admin/product/new"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-[11px] sm:text-xs font-bold shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </Link>

              <Link
                to="/shop/home"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#46242E] text-[#FFF5F8] text-[11px] font-bold"
              >
                Store
                <ExternalLink className="w-3 h-3 text-[#FF9EB8]" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 mt-2.5 border-t border-[#EBC1CF]/75">
            {QUICK_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAE8EF]/80 hover:bg-[#F3CAD8] border border-[#EBC1CF] text-[11px] font-bold text-[#5C3640]"
                >
                  <Icon className="w-3 h-3 text-[#B54368]" />
                  {mod.label}
                </Link>
              );
            })}
          </div>
        </header>

        {/* ==================== 6-CARD LIVE KPI STRIP ==================== */}
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            {
              label: `Revenue (${range.toUpperCase()})`,
              value: formatINR(metrics.revenue),
              accent: "text-[#3E2329]",
            },
            {
              label: "Orders Placed",
              value: String(metrics.ordersCount),
              accent: "text-[#3E2329]",
            },
            {
              label: "Avg Order Value",
              value: formatINR(metrics.aov),
              accent: "text-[#9E385A]",
            },
            {
              label: "Ready to Dispatch",
              value: String(metrics.pendingDispatch),
              accent: "text-amber-700",
              tab: "orders" as ActiveTab,
            },
            {
              label: "Pending Returns",
              value: String(metrics.pendingReturns),
              accent: "text-purple-700",
              tab: "returns" as ActiveTab,
            },
            {
              label: "Low Stock SKUs",
              value: String(metrics.lowStockCount),
              accent: "text-rose-700",
              tab: "stock" as ActiveTab,
            },
          ].map((kpi) => (
            <button
              key={kpi.label}
              type="button"
              onClick={() => kpi.tab && setActiveTab(kpi.tab)}
              className="text-left rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-3.5 shadow-xs hover:border-[#C8557A] transition-colors cursor-pointer"
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#754E59]">
                {kpi.label}
              </span>
              <span
                className={`block text-xl sm:text-2xl font-extrabold tabular-nums mt-1 ${kpi.accent}`}
              >
                {kpi.value}
              </span>
            </button>
          ))}
        </section>

        {/* ==================== PAYMENT SPLIT + WAREHOUSES ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <section className="lg:col-span-5 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3E2329]">
                <TrendingUp className="w-4 h-4 text-[#B54368]" />
                Payment Split ({range.toUpperCase()})
              </h2>
              <span className="text-[11px] font-bold text-[#754E59]">
                {metrics.ordersCount} orders
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#F1C9D8] overflow-hidden flex">
              <div
                className="h-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] transition-all duration-500"
                style={{ width: `${metrics.prepaidPct}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-white border border-[#EBC1CF] p-3">
                <span className="text-[10px] font-bold uppercase text-[#754E59]">
                  Prepaid (Razorpay)
                </span>
                <p className="text-base font-extrabold text-[#3E2329]">
                  {metrics.prepaidOrders} ({metrics.prepaidPct}%)
                </p>
              </div>
              <div className="rounded-xl bg-white border border-[#EBC1CF] p-3">
                <span className="text-[10px] font-bold uppercase text-[#754E59]">
                  Cash on Delivery
                </span>
                <p className="text-base font-extrabold text-[#3E2329]">
                  {metrics.codOrders} ({Math.max(0, 100 - metrics.prepaidPct)}%)
                </p>
              </div>
            </div>
          </section>

          <section className="lg:col-span-7 rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3E2329]">
                <Warehouse className="w-4 h-4 text-[#B54368]" />
                Active Fulfillment Hubs ({warehouses.length})
              </h2>
              <Link
                to="/admin/warehouses"
                className="text-[11px] font-bold text-[#9E385A] hover:underline"
              >
                Manage Hubs →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {warehouses.length === 0 ? (
                <p className="text-xs text-[#754E59]">
                  No warehouses registered yet — add your studio pickup address.
                </p>
              ) : (
                warehouses.slice(0, 4).map((wh) => (
                  <div
                    key={wh.ID ?? wh.id}
                    className="rounded-xl bg-white border border-[#EBC1CF] px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#3E2329] truncate">
                        {wh.Name ?? wh.name}
                      </p>
                      <p className="text-[10px] text-[#754E59] truncate">
                        {wh.City ?? wh.city} · {wh.Pincode ?? wh.pincode}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        (wh.IsActive ?? wh.is_active)
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {(wh.IsActive ?? wh.is_active) ? "Active" : "Paused"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* ==================== LIVE OPERATIONS TABLE ==================== */}
        <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
          <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-[#EBC1CF] bg-[#FFF2F6]">
            {(
              [
                { key: "orders", label: `Dispatch Queue (${allOrders.length})` },
                { key: "returns", label: `Returns (${allReturns.length})` },
                { key: "stock", label: `Low Stock (${lowStock.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                  activeTab === t.key
                    ? "bg-[#46242E] text-white"
                    : "bg-white text-[#6E4450] border border-[#E2ADC0]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {isOrdersLoading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
              <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
              Loading live operations...
            </div>
          ) : activeTab === "orders" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
                  {allOrders.slice(0, 10).map((o) => {
                    const st = String(o.Status ?? "").toLowerCase();
                    const canDispatch =
                      (st === "paid" ||
                        (st === "pending" &&
                          String(o.PaymentMethod).toLowerCase() === "cod")) &&
                      !o.Shipments?.[0]?.AWBCode;
                    return (
                      <tr key={o.ID} className="hover:bg-[#FAE8EF]/50">
                        <td className="py-2.5 px-4 font-bold text-[#3E2329]">
                          {o.OrderNumber || o.ID.slice(0, 8)}
                        </td>
                        <td className="py-2.5 px-3 text-[#754E59] uppercase text-[10px] font-bold">
                          {o.PaymentMethod} · {o.Status}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold tabular-nums">
                          {formatINR(Math.round(Number(o.TotalAmount ?? 0) / 100))}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {canDispatch ? (
                            <button
                              type="button"
                              onClick={() => handleDispatchOrder(o.ID)}
                              className="px-3 py-1 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] text-white text-[10px] font-bold cursor-pointer"
                            >
                              Pack &amp; Pickup
                            </button>
                          ) : (
                            <Link
                              to="/admin/orders"
                              className="text-[11px] font-bold text-[#9E385A] hover:underline"
                            >
                              View →
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : activeTab === "returns" ? (
            <div className="divide-y divide-[#EBC1CF]/70 bg-white/75">
              {allReturns.length === 0 ? (
                <p className="p-8 text-center text-xs text-[#754E59]">
                  No return requests right now.
                </p>
              ) : (
                allReturns.slice(0, 10).map((r) => (
                  <div
                    key={r.ID}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#3E2329]">
                        {r.Order?.OrderNumber || r.OrderID?.slice(0, 8)} ·{" "}
                        {r.Status}
                      </span>
                      <p className="text-[10px] text-[#754E59]">{r.Reason}</p>
                    </div>
                    {String(r.Status).toLowerCase() === "requested" && (
                      <button
                        type="button"
                        onClick={() => handleApproveReturn(r.ID)}
                        className="px-3 py-1 rounded-full bg-[#46242E] text-white text-[10px] font-bold cursor-pointer"
                      >
                        Approve Pickup
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#EBC1CF]/70 bg-white/75">
              {lowStock.length === 0 ? (
                <p className="p-8 text-center text-xs text-emerald-700 font-semibold">
                  All handmade crochet SKUs are well stocked.
                </p>
              ) : (
                lowStock.map((item) => (
                  <div
                    key={item.variant_id}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-[#3E2329] truncate">
                          {item.product_name} ({item.sku})
                        </p>
                        <p className="text-[10px] font-bold text-rose-700">
                          {item.stock} remaining
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestock(item.variant_id, item.sku)}
                      className="px-3 py-1 rounded-full bg-[#46242E] text-white text-[10px] font-bold cursor-pointer shrink-0"
                    >
                      +10 Stock
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;