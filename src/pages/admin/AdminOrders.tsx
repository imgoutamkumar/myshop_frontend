import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  PackageCheck,
  Printer,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";

import AdminPageHeader from "@/components/admin/shared/AdminPageHeader";
import { formatINR } from "@/components/admin/types/adminDashboard";
import {
  useDispatchOrderPickupMutation,
  useGetAdminOrdersQuery,
  useSyncShipmentTrackingMutation,
} from "@/redux/services/adminApi";
import { useCancelOrderMutation } from "@/redux/services/ordersApi";

interface BackendShipment {
  ID: string;
  AWBCode?: string;
  CourierName?: string;
  LabelURL?: string;
  TrackingURL?: string;
  Status: string;
  Warehouse?: { Name?: string; Code?: string };
}

interface BackendAdminOrder {
  ID: string;
  OrderNumber?: string;
  TotalAmount: number; // Paise
  PaymentMethod: string;
  Status: string;
  CreatedAt: string;
  OrderItems?: Array<{ ID: string; ProductName: string; Quantity: number }>;
  Shipments?: BackendShipment[];
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-100/90 text-amber-800 border-amber-300",
  paid: "bg-sky-100/90 text-sky-800 border-sky-300",
  confirmed: "bg-sky-100/90 text-sky-800 border-sky-300",
  shipped: "bg-indigo-100/90 text-indigo-800 border-indigo-300",
  delivered: "bg-emerald-100/90 text-emerald-800 border-emerald-300",
  cancelled: "bg-rose-100/90 text-rose-800 border-rose-300",
  returned: "bg-purple-100/90 text-purple-800 border-purple-300",
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const AdminOrders = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);


  const { data, isLoading, isFetching, isError, refetch } = useGetAdminOrdersQuery({
    status: statusFilter === "All" ? undefined : statusFilter,
    q: debouncedSearch || undefined,
    page,
    limit: 20,
  });

  const [dispatchOrderPickup] = useDispatchOrderPickupMutation();
  const [syncShipmentTracking] = useSyncShipmentTrackingMutation();
  const [cancelOrder] = useCancelOrderMutation();

  const orders: BackendAdminOrder[] = data?.orders ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));
  const handlePackAndDispatch = async (order: BackendAdminOrder) => {
    setBusyOrderId(order.ID);
    try {
      const res = await dispatchOrderPickup(order.ID).unwrap();
      const labelUrl = res?.shipments?.[0]?.LabelURL;
      setToast(
        labelUrl
          ? `Shiprocket pickup scheduled for ${order.OrderNumber || order.ID.slice(0, 8)} ✓`
          : "Shiprocket pickup scheduled ✓"
      );
      if (labelUrl) {
        window.open(labelUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setToast(
        getApiError(
          err,
          "Shiprocket dispatch failed. Verify warehouse pickup location."
        )
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSyncTracking = async (shipmentId: string, orderId: string) => {
    setBusyOrderId(orderId);
    try {
      await syncShipmentTracking(shipmentId).unwrap();
      setToast("Courier status synced from Shiprocket ✓");
    } catch (err) {
      setToast(getApiError(err, "Could not sync tracking right now."));
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleCancelOrder = async (order: BackendAdminOrder) => {
    setBusyOrderId(order.ID);
    try {
      await cancelOrder({
        orderId: order.ID,
        reason: "Cancelled by Admin prior to courier pickup",
      }).unwrap();
      setToast(`Cancelled ${order.OrderNumber || order.ID.slice(0, 8)} & released stock ✓`);
    } catch (err) {
      setToast(
        getApiError(err, "Order cannot be cancelled after courier pickup.")
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  // XSS-safe local packing slip fallback if Shiprocket Label PDF isn't generated yet
  const printPackingSlip = (order: BackendAdminOrder) => {
    const shipment = order.Shipments?.[0];
    if (shipment?.LabelURL) {
      window.open(shipment.LabelURL, "_blank", "noopener,noreferrer");
      return;
    }

    const win = window.open("", "_blank", "width=480,height=560");
    if (!win) return;
    const orderNum = escapeHtml(order.OrderNumber || order.ID);
    const itemsHtml = (order.OrderItems ?? [])
      .map(
        (i) =>
          `<li>${escapeHtml(i.ProductName)} &times; ${Number(i.Quantity)}</li>`
      )
      .join("");
    const totalStr = escapeHtml(formatINR(Math.round(order.TotalAmount / 100)));

    win.document.write(`<!doctype html><html><body style="font-family:system-ui;padding:24px;color:#3E2329;">
      <h2 style="margin:0 0 8px;color:#9E385A;">PikaPika Crochet Packing Slip</h2>
      <p><strong>Order:</strong> ${orderNum}</p>
      <p><strong>Payment:</strong> ${escapeHtml(order.PaymentMethod.toUpperCase())} · <strong>Total:</strong> ${totalStr}</p>
      <ul>${itemsHtml}</ul>
      <script>window.onload=()=>window.print();</script></body></html>`);
    win.document.close();
  };

  return (
    <div className="max-w-[1520px] mx-auto px-2.5 sm:px-4 lg:px-5 py-3 space-y-3 font-['Quicksand',sans-serif]">
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-bold text-[#FFF5F8] shadow-xl"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <AdminPageHeader
        title="Order Fulfillment"
        subtitle="Pack handmade crochet orders, schedule Shiprocket pickup & track live courier webhooks"
        count={total}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search order number, customer, email..."
        activeFilter={statusFilter}
        onFilterChange={(f) => {
          setStatusFilter(f);
          setPage(1);
        }}
        filters={[
          { key: "All", label: "All" },
          { key: "pending", label: "Pending" },
          { key: "paid", label: "Paid / Ready to Pack" },
          { key: "shipped", label: "Shipped" },
          { key: "delivered", label: "Delivered" },
          { key: "cancelled", label: "Cancelled" },
        ]}
        actions={
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white hover:bg-[#FAE8EF] border border-[#E2ADC0] text-xs font-bold text-[#4A2B33] cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#B54368] ${isFetching ? "animate-spin" : ""
                }`}
            />
            Refresh
          </button>
        }
      />

      <section className="rounded-2xl border border-[#E6B2C3] bg-[#FFF6F9]/95 shadow-[0_8px_24px_rgba(166,64,98,0.1)] overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-[#754E59]">
            <Loader2 className="w-4 h-4 animate-spin text-[#C8557A]" />
            Loading live orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-xs font-semibold text-[#754E59]">
            No orders match this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#EBC1CF] bg-[#FFF2F6] text-xs font-bold text-[#6E4450]">
                  <span>
                    Page {page} of {totalPages} ({total} orders)
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="px-3 py-1 rounded-full bg-white border border-[#E2ADC0] disabled:opacity-45 cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="px-3 py-1 rounded-full bg-white border border-[#E2ADC0] disabled:opacity-45 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
              <thead>
                <tr className="border-b border-[#EBC1CF] bg-[#FFF2F6] text-[10px] font-extrabold uppercase tracking-wider text-[#7D5360]">
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-3">Pieces &amp; Pay</th>
                  <th className="py-2.5 px-3">Warehouse &amp; 3PL Courier</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBC1CF]/70 bg-white/75">
                {orders.map((order) => {
                  const shipment = order.Shipments?.[0];
                  const isBusy = busyOrderId === order.ID;
                  const statusKey = (order.Status || "pending").toLowerCase();
                  const isCOD = order.PaymentMethod?.toLowerCase() === "cod";
                  const canDispatch =
                    (statusKey === "paid" || (statusKey === "pending" && isCOD)) &&
                    !shipment?.AWBCode;
                  const canCancel =
                    statusKey === "pending" ||
                    (statusKey === "paid" && !shipment?.AWBCode);
                  const totalUnits =
                    order.OrderItems?.reduce((sum, i) => sum + i.Quantity, 0) ??
                    0;

                  return (
                    <tr key={order.ID} className="hover:bg-[#FAE8EF]/55">
                      <td className="py-2.5 px-4">
                        <span className="font-extrabold text-[#3E2329] block">
                          {order.OrderNumber || order.ID.slice(0, 8)}
                        </span>
                        <span className="text-[10px] text-[#8C6570]">
                          {new Date(order.CreatedAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="font-bold text-[#3E2329] block truncate max-w-[200px]">
                          {order.OrderItems?.[0]?.ProductName || "Crochet Order"}
                        </span>
                        <span className="text-[10px] text-[#754E59]">
                          {totalUnits} {totalUnits === 1 ? "piece" : "pieces"} ·{" "}
                          {order.PaymentMethod?.toUpperCase()}
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-[#3E2329] block">
                          {shipment?.Warehouse?.Name || "Nearest Hub"}
                        </span>
                        {shipment?.AWBCode ? (
                          <div className="inline-flex items-center gap-1.5 text-[10px] text-[#9E385A] font-mono">
                            <Truck className="w-3 h-3 text-[#B54368]" />
                            <span>
                              {shipment.CourierName || "Shiprocket"} ·{" "}
                              {shipment.AWBCode}
                            </span>
                            {shipment.TrackingURL && (
                              <a
                                href={shipment.TrackingURL}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Track parcel"
                                className="hover:text-[#46242E]"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] font-semibold text-[#8C6570]">
                            Awaiting pack &amp; pickup
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right font-extrabold text-[#3E2329] tabular-nums">
                        {formatINR(Math.round(order.TotalAmount / 100))}
                      </td>

                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${STATUS_BADGE[statusKey] ||
                            "bg-stone-100 text-stone-700 border-stone-200"
                            }`}
                        >
                          {order.Status}
                        </span>
                      </td>

                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => printPackingSlip(order)}
                            title={
                              shipment?.LabelURL
                                ? "Download Shiprocket Label PDF"
                                : "Print Packing Slip"
                            }
                            className="size-7 rounded-full bg-white border border-[#E2ADC0] hover:bg-[#FAE8EF] text-[#5C3640] flex items-center justify-center cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {canDispatch && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handlePackAndDispatch(order)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] disabled:opacity-55 text-white text-[10px] font-bold shadow-xs cursor-pointer"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <PackageCheck className="w-3 h-3" />
                              )}
                              Pack &amp; Request Pickup
                            </button>
                          )}

                          {shipment?.AWBCode &&
                            statusKey !== "delivered" &&
                            statusKey !== "cancelled" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleSyncTracking(shipment.ID, order.ID)
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#46242E] hover:bg-[#B53F66] disabled:opacity-55 text-[#FFF5F8] text-[10px] font-bold cursor-pointer"
                              >
                                <RefreshCw
                                  className={`w-3 h-3 ${isBusy ? "animate-spin" : ""
                                    }`}
                                />
                                Sync Courier
                              </button>
                            )}

                          {canCancel && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleCancelOrder(order)}
                              title="Cancel order & release reserved stock"
                              className="size-7 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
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
        )}
      </section>
    </div>
  );
};

export default AdminOrders;