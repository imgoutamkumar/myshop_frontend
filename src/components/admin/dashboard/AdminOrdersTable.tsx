import { useMemo, useState } from "react";
import {
  CheckCircle2,
  PackagePlus,
  Search,
  Truck,
  X,
} from "lucide-react";
import {
  formatINR,
  ORDER_BADGE,
  RETURN_BADGE,
  type AdminOrderRow,
  type AdminOrderStatus,
  type AdminReturnRow,
  type AdminReturnStatus,
  type LowStockSku,
} from "@/components/admin/types/adminDashboard";

export type OperationsTab = "orders" | "returns" | "inventory";

interface AdminOrdersTableProps {
  activeTab: OperationsTab;
  onChangeTab: (tab: OperationsTab) => void;
  orders: AdminOrderRow[];
  returns: AdminReturnRow[];
  lowStock: LowStockSku[];
  onAdvanceOrderStatus: (orderId: string, nextStatus: AdminOrderStatus) => void;
  onAdvanceReturnStatus: (returnId: string, nextStatus: AdminReturnStatus) => void;
  onRestockSku: (sku: string) => void;
}

const NEXT_ORDER_ACTION: Partial<
  Record<AdminOrderStatus, { label: string; next: AdminOrderStatus }>
> = {
  Pending: { label: "Pack & Route", next: "Packed" },
  Packed: { label: "Dispatch", next: "Out for Delivery" },
  "Out for Delivery": { label: "Mark Delivered", next: "Delivered" },
};

const NEXT_RETURN_ACTION: Partial<
  Record<AdminReturnStatus, { label: string; next: AdminReturnStatus }>
> = {
  Requested: { label: "Assign Pickup", next: "Pickup Assigned" },
  "Pickup Assigned": { label: "Start QC", next: "QC Pending" },
  "QC Pending": { label: "Issue Refund", next: "Refunded" },
};

const AdminOrdersTable = ({
  activeTab,
  onChangeTab,
  orders,
  returns,
  lowStock,
  onAdvanceOrderStatus,
  onAdvanceReturnStatus,
  onRestockSku,
}: AdminOrdersTableProps) => {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const q = query.trim().toLowerCase();

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.warehouse.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, q]);

  const filteredReturns = useMemo(() => {
    return returns.filter((r) => {
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.itemName.toLowerCase().includes(q)
      );
    });
  }, [returns, q]);

  const filteredStock = useMemo(() => {
    return lowStock.filter((s) => {
      if (!q) return true;
      return (
        s.sku.toLowerCase().includes(q) ||
        s.productName.toLowerCase().includes(q) ||
        s.warehouse.toLowerCase().includes(q)
      );
    });
  }, [lowStock, q]);

  const tabs: { id: OperationsTab; label: string; count: number }[] = [
    { id: "orders", label: "Live Orders", count: orders.length },
    { id: "returns", label: "Returns & Refunds", count: returns.length },
    { id: "inventory", label: "Low Stock SKUs", count: lowStock.length },
  ];

  return (
    <section
      id="admin-operations-table"
      className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_10px_28px_rgba(166,64,98,0.11)] overflow-hidden"
    >
      {/* Top Toolbar: Tabs + Search + Order Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 p-3 sm:p-4 border-b border-[#EBC1CF] bg-[#FAE8EF]/55">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onChangeTab(tab.id);
                  setStatusFilter("All");
                }}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                    : "bg-white/90 border border-[#E5B2C3] text-[#6E4450] hover:bg-[#F8DCE6]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[9px] leading-none rounded-full ${
                    active
                      ? "bg-[#C8557A] text-white"
                      : "bg-[#FAE8EF] text-[#9E385A]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "orders" && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter order status"
              className="h-9 rounded-full border border-[#E2ADC0] bg-white px-3 text-xs font-bold text-[#4A2B33] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30 cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Packed">Packed</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
          )}

          <div className="relative flex-1 md:w-60">
            <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full h-9 pl-8 pr-7 rounded-full border border-[#E2ADC0] bg-white text-xs font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C6570] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ==================== TAB 1: LIVE ORDERS ==================== */}
      {activeTab === "orders" && (
        <>
          {/* Mobile Compact Card List */}
          <div className="md:hidden divide-y divide-[#EBC1CF]/75">
            {filteredOrders.map((order) => {
              const nextAct = NEXT_ORDER_ACTION[order.status];
              return (
                <div key={order.id} className="p-3 space-y-1.5 bg-white/75">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#3E2329]">
                      {order.id} · {order.customerName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        ORDER_BADGE[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6E4D55]">
                    {order.warehouse} → {order.city} ({order.pincode}) ·{" "}
                    {order.payment}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-extrabold text-[#3E2329] tabular-nums">
                      {formatINR(order.total)}{" "}
                      <span className="text-[10px] font-semibold text-[#8C6570]">
                        ({order.itemsCount} items)
                      </span>
                    </span>
                    {nextAct && (
                      <button
                        type="button"
                        onClick={() =>
                          onAdvanceOrderStatus(order.id, nextAct.next)
                        }
                        className="px-3 py-1 rounded-full bg-[#C8557A] text-white text-[10px] font-bold cursor-pointer"
                      >
                        {nextAct.label}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop High-Density Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Hub & Rider</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/70">
                {filteredOrders.map((order) => {
                  const nextAct = NEXT_ORDER_ACTION[order.status];
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FAE8EF]/55 transition-colors"
                    >
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-[#3E2329] block">
                          {order.id}
                        </span>
                        <span className="text-[10px] text-[#8C6570]">
                          {order.placedAt} · {order.itemsCount} pcs
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-[#3E2329] block">
                          {order.customerName}
                        </span>
                        <span className="text-[10px] text-[#754E59]">
                          {order.city} {order.pincode} · +91{" "}
                          {order.customerPhone}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-[#3E2329] block">
                          {order.warehouse}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#754E59]">
                          <Truck className="w-3 h-3 text-[#B54368]" />
                          {order.rider}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#5C3942]">
                        {order.payment}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#3E2329] tabular-nums">
                        {formatINR(order.total)}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            ORDER_BADGE[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        {nextAct ? (
                          <button
                            type="button"
                            onClick={() =>
                              onAdvanceOrderStatus(order.id, nextAct.next)
                            }
                            className="px-3 py-1 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            {nextAct.label}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Done
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ==================== TAB 2: RETURNS & REFUNDS ==================== */}
      {activeTab === "returns" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                <th className="py-2.5 px-4">Return / Order</th>
                <th className="py-2.5 px-3">Customer & Item</th>
                <th className="py-2.5 px-3">Hub / OTP</th>
                <th className="py-2.5 px-3 text-right">Refund</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/70">
              {filteredReturns.map((ret) => {
                const nextAct = NEXT_RETURN_ACTION[ret.status];
                return (
                  <tr
                    key={ret.id}
                    className="hover:bg-[#FAE8EF]/55 transition-colors"
                  >
                    <td className="py-2.5 px-4">
                      <span className="font-extrabold text-[#3E2329] block">
                        {ret.id}
                      </span>
                      <span className="text-[10px] text-[#8C6570]">
                        {ret.orderId} · {ret.requestedAt}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-[#3E2329] block">
                        {ret.customerName}
                      </span>
                      <span className="text-[10px] text-[#754E59]">
                        {ret.itemName} · {ret.reason}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-[#3E2329] block">
                        {ret.warehouse}
                      </span>
                      <span className="text-[10px] font-bold text-[#9E385A]">
                        OTP: {ret.pickupOtp}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="font-extrabold text-[#3E2329] tabular-nums block">
                        {formatINR(ret.refundAmount)}
                      </span>
                      <span className="text-[10px] text-[#754E59]">
                        {ret.refundMethod}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          RETURN_BADGE[ret.status]
                        }`}
                      >
                        {ret.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {nextAct ? (
                        <button
                          type="button"
                          onClick={() =>
                            onAdvanceReturnStatus(ret.id, nextAct.next)
                          }
                          className="px-3 py-1 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-[11px] font-bold shadow-xs cursor-pointer"
                        >
                          {nextAct.label}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ==================== TAB 3: LOW STOCK INVENTORY ==================== */}
      {activeTab === "inventory" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-3">Product & Variant</th>
                <th className="py-2.5 px-3">Warehouse</th>
                <th className="py-2.5 px-3 text-right">Price</th>
                <th className="py-2.5 px-3 text-center">Stock</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/70">
              {filteredStock.map((item) => (
                <tr
                  key={item.sku}
                  className="hover:bg-[#FAE8EF]/55 transition-colors"
                >
                  <td className="py-2.5 px-4 font-extrabold text-[#9E385A] font-mono">
                    {item.sku}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-[#3E2329] block">
                      {item.productName}
                    </span>
                    <span className="text-[10px] text-[#754E59]">
                      {item.variant}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#5C3942]">
                    {item.warehouse}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#3E2329] tabular-nums">
                    {formatINR(item.price)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        item.stock === 0
                          ? "bg-rose-100 text-rose-700 border-rose-300"
                          : "bg-amber-100 text-amber-800 border-amber-300"
                      }`}
                    >
                      {item.stock} / {item.reorderLevel}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onRestockSku(item.sku)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <PackagePlus className="w-3 h-3" />
                      +20 Units
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AdminOrdersTable;