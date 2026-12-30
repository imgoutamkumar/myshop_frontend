import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Printer, Truck, XCircle } from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import {
  formatINR,
  MOCK_ADMIN_ORDERS,
  ORDER_BADGE,
  type AdminOrderRow,
  type AdminOrderStatus,
} from "@/components/admin/types/adminDashboard";

const NEXT_STEP: Partial<
  Record<AdminOrderStatus, { label: string; next: AdminOrderStatus }>
> = {
  Pending: { label: "Pack & Route", next: "Packed" },
  Packed: { label: "Dispatch Rider", next: "Out for Delivery" },
  "Out for Delivery": { label: "Mark Delivered", next: "Delivered" },
};

const RIDERS = ["Amit Das", "Vikram Mahto", "Ravi Kumar", "Deepak Sahu"];

const AdminOrders = () => {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState<AdminOrderRow[]>(MOCK_ADMIN_ORDERS);
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.pincode.includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const updateStatus = (id: string, next: AdminOrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status: next,
              rider:
                o.rider === "Unassigned" && next !== "Cancelled"
                  ? RIDERS[0]
                  : o.rider,
            }
          : o
      )
    );
    setToast(`${id} updated to ${next} ✓`);
  };

  const assignRider = (id: string, rider: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, rider } : o))
    );
    setToast(`Assigned ${rider} to ${id} ✓`);
  };

  const printSlip = (order: AdminOrderRow) => {
    const win = window.open("", "_blank", "width=480,height=560");
    if (!win) return;
    win.document.write(`<!doctype html><html><body style="font-family:system-ui;padding:24px;color:#3E2329;">
      <h2 style="margin:0;color:#9E385A;">PikaPika Packing Slip</h2>
      <p><strong>Order:</strong> ${order.id} · ${order.placedAt}</p>
      <p><strong>Ship To:</strong> ${order.customerName} (+91 ${order.customerPhone})<br/>${order.city} — ${order.pincode}</p>
      <p><strong>Hub:</strong> ${order.warehouse} · <strong>Rider:</strong> ${order.rider}</p>
      <p><strong>Payment:</strong> ${order.payment} · <strong>Total:</strong> ${formatINR(order.total)}</p>
      <script>window.onload=()=>window.print();</script></body></html>`);
    win.document.close();
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8]" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Order Fulfillment"
        subtitle="Route orders to nearest hubs, assign delivery riders & print slips"
        count={orders.length}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search ORD-, customer, pincode..."
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        filters={[
          { key: "All", label: "All", count: orders.length },
          {
            key: "Pending",
            label: "Pending",
            count: orders.filter((o) => o.status === "Pending").length,
          },
          {
            key: "Packed",
            label: "Packed",
            count: orders.filter((o) => o.status === "Packed").length,
          },
          {
            key: "Out for Delivery",
            label: "Out for Delivery",
            count: orders.filter((o) => o.status === "Out for Delivery").length,
          },
          {
            key: "Delivered",
            label: "Delivered",
            count: orders.filter((o) => o.status === "Delivered").length,
          },
        ]}
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                <th className="py-2.5 px-4">Order</th>
                <th className="py-2.5 px-3">Customer & Pincode</th>
                <th className="py-2.5 px-3">Hub & Delivery Rider</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
              {filtered.map((order) => {
                const next = NEXT_STEP[order.status];
                return (
                  <tr key={order.id} className="hover:bg-[#FAE8EF]/55">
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
                        {order.city} {order.pincode} · +91 {order.customerPhone}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-[#3E2329] block">
                        {order.warehouse}
                      </span>
                      <div className="inline-flex items-center gap-1 mt-0.5">
                        <Truck className="w-3 h-3 text-[#B54368]" />
                        <select
                          value={order.rider}
                          onChange={(e) => assignRider(order.id, e.target.value)}
                          aria-label={`Assign rider for ${order.id}`}
                          className="rounded-md border border-[#E5B2C3] bg-[#FFF6F9] px-1.5 py-0.5 text-[10px] font-bold text-[#5C3640]"
                        >
                          <option value="Unassigned">Unassigned</option>
                          {RIDERS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="font-extrabold text-[#3E2329] tabular-nums block">
                        {formatINR(order.total)}
                      </span>
                      <span className="text-[10px] text-[#754E59]">
                        {order.payment}
                      </span>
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
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => printSlip(order)}
                          title="Print packing slip"
                          className="size-7 rounded-full bg-white border border-[#E2ADC0] hover:bg-[#FAE8EF] text-[#5C3640] flex items-center justify-center cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        {next && (
                          <button
                            type="button"
                            onClick={() => updateStatus(order.id, next.next)}
                            className="px-3 py-1 rounded-full bg-[#46242E] hover:bg-[#B53F66] text-[#FFF5F8] text-[10px] font-bold cursor-pointer"
                          >
                            {next.label}
                          </button>
                        )}
                        {order.status === "Pending" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(order.id, "Cancelled")}
                            title="Cancel order"
                            className="size-7 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminOrders;