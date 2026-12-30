import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import ReturnCard from "@/components/shop/returns/ReturnCard";
import ReturnRequestSheet from "@/components/shop/orders/ReturnRequestSheet";
import {
  formatINR,
  type OrderRecord,
  type ReturnRequestPayload,
} from "@/components/shop/types/order";
import type { ReturnRecord } from "@/components/shop/types/return";
import {
  useCancelReturnMutation,
  useGetMyOrdersQuery,
  useGetMyReturnsQuery,
  useRequestReturnMutation,
} from "@/redux/services/ordersApi";

type ReturnFilterTab = "All" | "In Progress" | "Refunded" | "Cancelled";

const FILTER_TABS: ReturnFilterTab[] = [
  "All",
  "In Progress",
  "Refunded",
  "Cancelled",
];

function escapeHtml(raw: string): string {
  return String(raw ?? "")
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

function mapReturnStatus(raw: string): ReturnRecord["status"] {
  const s = (raw || "").toLowerCase();
  if (s === "cancelled" || s === "rejected") return "Cancelled";
  if (s === "refunded" || s === "completed") return "Refunded";
  if (s.includes("qc") || s.includes("quality") || s.includes("received")) {
    return "Quality Check";
  }
  if (s.includes("pickup") || s.includes("approved")) {
    return "Pickup Scheduled";
  }
  return "Requested";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBackendReturn(raw: any): { record: ReturnRecord; uuid: string; orderUuid: string } {
  const uuid = String(raw.ID ?? raw.id ?? "");
  const order = raw.Order ?? raw.order ?? {};
  const orderUuid = String(raw.OrderID ?? raw.order_id ?? order.ID ?? "");
  const orderNum = String(
    order.OrderNumber ?? order.order_number ?? orderUuid.slice(0, 8)
  );
  const firstItem = (order.OrderItems ?? order.order_items ?? [])[0] ?? {};
  const variant = firstItem.Variant ?? firstItem.variant ?? {};
  const img =
    variant?.Images?.[0]?.ImageURL ?? variant?.images?.[0]?.url ?? "";

  const status = mapReturnStatus(String(raw.Status ?? raw.status ?? "requested"));
  const totalPaise = Number(order.TotalAmount ?? order.total_amount ?? 0);
  const refundAmount = Math.round((totalPaise / 100) * 100) / 100;
  const created = raw.CreatedAt ?? raw.created_at;
  const requestedAt = created
    ? new Date(created).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const displayId = `RET-${uuid.slice(0, 6).toUpperCase()}`;

  const record: ReturnRecord = {
    id: displayId,
    orderId: orderNum,
    productId: String(variant.ProductID ?? variant.product_id ?? ""),
    variantId: String(firstItem.VariantID ?? firstItem.variant_id ?? ""),
    itemName: String(
      firstItem.ProductName ?? firstItem.product_name ?? "Crochet Order"
    ),
    itemVariant: String(firstItem.SKU ?? firstItem.sku ?? "Standard"),
    itemImg: img,
    reason: String(raw.Reason ?? raw.reason ?? "Return requested"),
    requestedAt,
    refundAmount,
    refundMethod:
      String(order.PaymentMethod ?? "").toLowerCase() === "cod"
        ? "Store Credit" // <-- replace with your exact COD value from return.ts if different
        : "Original Payment Method",
    status,
    pickupAgent: "Shiprocket Reverse Pickup",
    pickupSlot:
      status === "Pickup Scheduled" ? "Within 24–48 hrs" : "Pending approval",
    pickupOtp: "",
    pickupAddress: "Your order delivery address",
    etaText:
      status === "Refunded"
        ? "Refund credited"
        : status === "Cancelled"
        ? "Return cancelled"
        : status === "Pickup Scheduled"
        ? "Reverse pickup scheduled via Shiprocket"
        : "Under studio review",
    checkpoints: [
      {
        id: `cp-${uuid}`,
        status:
          status === "Pickup Scheduled"
            ? "Return Approved & Pickup Scheduled"
            : `Return ${status}`,
        location: String(raw.Reason ?? raw.reason ?? "Submitted online"),
        timestamp: requestedAt,
        completed: true,
      },
    ],
  };

  return { record, uuid, orderUuid };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDeliveredOrder(raw: any): { order: OrderRecord; uuid: string } {
  const uuid = String(raw.ID ?? raw.id ?? "");
  const displayId = String(raw.OrderNumber ?? raw.order_number ?? uuid.slice(0, 8));
  const rawItems = raw.OrderItems ?? raw.order_items ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = rawItems.map((oi: any) => ({
    id: String(oi.ID ?? oi.id ?? ""),
    productId: String(oi.Variant?.ProductID ?? ""),
    variantId: String(oi.VariantID ?? ""),
    name: String(oi.ProductName ?? "Crochet Piece"),
    variant: String(oi.SKU ?? "Standard"),
    qty: Number(oi.Quantity ?? 1),
    price: Math.round((Number(oi.ProductPrice ?? 0) / 100) * 100) / 100,
    img: oi.Variant?.Images?.[0]?.ImageURL ?? "",
  }));

  const total = Math.round((Number(raw.TotalAmount ?? 0) / 100) * 100) / 100;
  const order = {
    id: displayId,
    date: raw.CreatedAt
      ? new Date(raw.CreatedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "",
    status: "Delivered",
    trackingId: "",
    etaText: "Delivered",
    paymentMethod: String(raw.PaymentMethod ?? "prepaid"),
    shippingName: "Customer",
    shippingAddress: "Saved address",
    subtotal: total,
    discount: 0,
    shippingFee: 0,
    total,
    items,
  } as unknown as OrderRecord;

  return { order, uuid };
}

/** XSS-safe printable refund credit slip */
function openRefundSlip(record: ReturnRecord) {
  const win = window.open("", "_blank", "width=700,height=720");
  if (!win) return;

  win.document.write(`<!doctype html>
<html>
  <head><title>Refund Slip ${escapeHtml(record.id)} - PikaPika</title></head>
  <body style="font-family:system-ui,sans-serif;color:#3E2329;padding:32px;max-width:620px;margin:auto;">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #E8B7C7;padding-bottom:14px;">
      <div>
        <h1 style="margin:0;color:#9E385A;">PikaPika Crochet Atelier</h1>
        <small style="color:#754E59;">Refund Credit Slip · ${escapeHtml(record.id)}</small>
      </div>
      <div style="text-align:right;font-size:13px;">
        <div><strong>Order:</strong> ${escapeHtml(record.orderId)}</div>
        <div><strong>Date:</strong> ${escapeHtml(record.requestedAt)}</div>
      </div>
    </div>
    <div style="margin:20px 0;padding:16px;border-radius:12px;background:#FAE8EF;font-size:14px;line-height:1.7;">
      <div><strong>Item:</strong> ${escapeHtml(record.itemName)} (${escapeHtml(record.itemVariant)})</div>
      <div><strong>Reason:</strong> ${escapeHtml(record.reason)}</div>
      <div><strong>Refund Destination:</strong> ${escapeHtml(record.refundMethod)}</div>
      ${record.refundRefId ? `<div><strong>Reference ID:</strong> ${escapeHtml(record.refundRefId)}</div>` : ""}
      <div style="font-size:18px;font-weight:700;color:#9E385A;margin-top:8px;">Refund Amount: ${escapeHtml(formatINR(record.refundAmount))}</div>
    </div>
    <p style="font-size:12px;color:#754E59;">Pickup Address: ${escapeHtml(record.pickupAddress)}</p>
    <script>window.onload = () => window.print();</script>
  </body>
</html>`);
  win.document.close();
}

const Returns = () => {
  const {
    data: rawReturns = [],
    isLoading,
    isError,
    refetch,
  } = useGetMyReturnsQuery();
  const { data: deliveredOrdersData } = useGetMyOrdersQuery({
    status: "delivered",
    limit: 50,
  });

  const [requestReturnMutation] = useRequestReturnMutation();
  const [cancelReturnMutation] = useCancelReturnMutation();

  const { returns, returnUuidByDisplayId, activeReturnOrderUuids } = useMemo(() => {
    const list: ReturnRecord[] = [];
    const uuidMap: Record<string, string> = {};
    const activeOrderSet = new Set<string>();

    for (const raw of rawReturns) {
      const { record, uuid, orderUuid } = mapBackendReturn(raw);
      list.push(record);
      uuidMap[record.id] = uuid;
      if (record.status !== "Cancelled" && orderUuid) {
        activeOrderSet.add(orderUuid);
      }
    }
    return {
      returns: list,
      returnUuidByDisplayId: uuidMap,
      activeReturnOrderUuids: activeOrderSet,
    };
  }, [rawReturns]);

  const { eligibleDeliveredOrders, orderUuidByDisplayId } = useMemo(() => {
    const eligible: OrderRecord[] = [];
    const uuidMap: Record<string, string> = {};
    for (const raw of deliveredOrdersData?.orders ?? []) {
      const { order, uuid } = mapDeliveredOrder(raw);
      uuidMap[order.id] = uuid;
      if (!activeReturnOrderUuids.has(uuid)) {
        eligible.push(order);
      }
    }
    return {
      eligibleDeliveredOrders: eligible,
      orderUuidByDisplayId: uuidMap,
    };
  }, [deliveredOrdersData?.orders, activeReturnOrderUuids]);

  const [activeFilter, setActiveFilter] = useState<ReturnFilterTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [orderPickerOpen, setOrderPickerOpen] = useState(false);
  const [selectedOrderForReturn, setSelectedOrderForReturn] =
    useState<OrderRecord | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!expandedId && returns.length > 0) {
      setExpandedId(returns[0].id);
    }
  }, [returns, expandedId]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const summary = useMemo(() => {
    const inProgress = returns.filter(
      (r) =>
        r.status === "Requested" ||
        r.status === "Pickup Scheduled" ||
        r.status === "Quality Check"
    );
    const refunded = returns.filter((r) => r.status === "Refunded");

    return {
      activeCount: inProgress.length,
      pendingAmount: inProgress.reduce((sum, r) => sum + r.refundAmount, 0),
      refundedAmount: refunded.reduce((sum, r) => sum + r.refundAmount, 0),
    };
  }, [returns]);

  const counts = useMemo(
    () => ({
      All: returns.length,
      "In Progress": summary.activeCount,
      Refunded: returns.filter((r) => r.status === "Refunded").length,
      Cancelled: returns.filter((r) => r.status === "Cancelled").length,
    }),
    [returns, summary.activeCount]
  );

  const filteredReturns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return returns.filter((record) => {
      if (activeFilter === "In Progress") {
        if (record.status === "Refunded" || record.status === "Cancelled") {
          return false;
        }
      } else if (activeFilter !== "All" && record.status !== activeFilter) {
        return false;
      }

      if (!q) return true;
      return (
        record.id.toLowerCase().includes(q) ||
        record.orderId.toLowerCase().includes(q) ||
        record.itemName.toLowerCase().includes(q)
      );
    });
  }, [returns, activeFilter, searchQuery]);

  const handleCancelReturn = async (displayId: string) => {
    const realUuid = returnUuidByDisplayId[displayId] ?? displayId;
    try {
      await cancelReturnMutation(realUuid).unwrap();
      setToastMessage(`Return ${displayId} cancelled.`);
    } catch (err) {
      setToastMessage(
        getApiError(err, "Return cannot be cancelled at this stage.")
      );
    }
  };

  const handleCreateReturn = async (payload: ReturnRequestPayload) => {
    const orderUuid = orderUuidByDisplayId[payload.orderId] ?? payload.orderId;
    const reasonText =
      [payload.reason, payload.note].filter(Boolean).join(" — ") ||
      "Customer return request";

    try {
      await requestReturnMutation({
        order_id: orderUuid,
        reason: reasonText,
      }).unwrap();
      setSelectedOrderForReturn(null);
      setActiveFilter("All");
      setToastMessage(`Return submitted for ${payload.orderId} ♡`);
    } catch (err) {
      setToastMessage(
        getApiError(err, "Could not submit return request right now.")
      );
    }
  };

  const handleStartNewReturn = () => {
    if (eligibleDeliveredOrders.length === 1) {
      setSelectedOrderForReturn(eligibleDeliveredOrders[0]);
      return;
    }
    setOrderPickerOpen(true);
  };

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AbstractCuteBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[#E5AEC0] bg-[#46242E] px-4 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-[92vw]"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-14 sm:pb-20 space-y-2.5 sm:space-y-4">
        {/* ==================== COMPACT STICKY HEADER ==================== */}
        <header className="sticky top-2 z-30 rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.13)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                to="/shop/profile"
                aria-label="Back to Profile"
                className="size-8 sm:size-9 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] shrink-0 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                    Returns &amp; Refunds
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] sm:text-xs font-bold text-[#9E385A]">
                    {returns.length}
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Doorstep Shiprocket reverse pickups, studio QC &amp; refund status
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {eligibleDeliveredOrders.length > 0 ? (
                <button
                  type="button"
                  onClick={handleStartNewReturn}
                  className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-3.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-[11px] sm:text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Return</span>
                </button>
              ) : (
                <Link
                  to="/shop/orders"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 rounded-full bg-[#FAE8EF] hover:bg-[#F5D3DF] border border-[#E5B2C3] text-[11px] sm:text-xs font-bold text-[#9E385A]"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Orders</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={searchOpen ? "Close search" : "Search returns"}
                className={`size-8 sm:size-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  searchOpen || searchQuery
                    ? "bg-[#46242E] border-[#46242E] text-white"
                    : "bg-white border-[#E2ADC0] text-[#6E4450]"
                }`}
              >
                {searchOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {(searchOpen || searchQuery) && (
            <div className="relative mt-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <Search className="w-3.5 h-3.5 text-[#9E385A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Return ID, Order ID, or crochet item..."
                className="w-full h-9 sm:h-10 pl-9 pr-8 rounded-full bg-white border border-[#E2ADC0] text-xs sm:text-sm text-[#3E2329] placeholder:text-[#9E7883] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6570] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 mt-2.5 border-t border-[#E8B8C8]/75">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#46242E] text-[#FFF5F8] shadow-xs"
                      : "bg-[#F8DCE6] text-[#6E4450] hover:bg-[#F2C7D7]"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`px-1.5 py-0.5 text-[9px] leading-none rounded-full ${
                      isActive
                        ? "bg-[#C8557A] text-white"
                        : "bg-white/80 text-[#9E385A]"
                    }`}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* ==================== COMPACT REFUND SUMMARY STRIP ==================== */}
        <section className="grid grid-cols-3 divide-x divide-[#E8B8C8]/75 rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 shadow-xs overflow-hidden">
          <div className="py-2.5 px-2 sm:py-3.5 text-center">
            <span className="block text-sm sm:text-lg font-bold text-[#3E2329] leading-tight">
              {summary.activeCount}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-[#754E59]">
              Active Pickups
            </span>
          </div>
          <div className="py-2.5 px-2 sm:py-3.5 text-center">
            <span className="block text-sm sm:text-lg font-bold text-[#9E385A] leading-tight">
              {formatINR(summary.pendingAmount)}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-[#754E59]">
              Pending Refund
            </span>
          </div>
          <div className="py-2.5 px-2 sm:py-3.5 text-center">
            <span className="block text-sm sm:text-lg font-bold text-emerald-700 leading-tight">
              {formatINR(summary.refundedAmount)}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-[#754E59]">
              Total Refunded
            </span>
          </div>
        </section>

        {/* ==================== LOADING / ERROR / RETURN CARDS ==================== */}
        {isLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Loading your return requests...
            </p>
          </section>
        ) : isError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2.5">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Unable to load returns right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </section>
        ) : filteredReturns.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-12 text-center shadow-[0_10px_28px_rgba(166,64,98,0.11)]">
            <div className="mx-auto mb-3 size-12 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-[#B54368]" />
            </div>
            <h2 className="text-lg font-serif font-semibold text-[#3E2329]">
              No returns found
            </h2>
            <p className="text-xs sm:text-sm text-[#754E59] mt-1 mb-5">
              {searchQuery || activeFilter !== "All"
                ? "Try clearing your search or switching status filters."
                : "Eligible delivered orders can be returned within 7 days of delivery."}
            </p>
            {searchQuery || activeFilter !== "All" ? (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("All");
                  setSearchQuery("");
                }}
                className="px-6 py-2.5 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
              >
                Show All Returns
              </button>
            ) : (
              <Link
                to="/shop/orders"
                className="inline-flex px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm"
              >
                View My Orders
              </Link>
            )}
          </section>
        ) : (
          <main className="space-y-2.5 sm:space-y-4">
            {filteredReturns.map((record) => (
              <ReturnCard
                key={record.id}
                record={record}
                isTrackingOpen={expandedId === record.id}
                onToggleTrack={() =>
                  setExpandedId((prev) =>
                    prev === record.id ? null : record.id
                  )
                }
                onCancelReturn={handleCancelReturn}
                onViewCreditNote={openRefundSlip}
                onCopyCode={(label, val) =>
                  setToastMessage(`${label} ${val} copied!`)
                }
              />
            ))}
          </main>
        )}
      </div>

      {/* Delivered Order Picker Sheet */}
      {orderPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose a delivered order to return"
        >
          <div
            onClick={() => setOrderPickerOpen(false)}
            className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full sm:max-w-md rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-[#E6B2C3] bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
            <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="text-base font-serif font-semibold text-[#3E2329]">
                Select Order to Return
              </h2>
              <button
                type="button"
                onClick={() => setOrderPickerOpen(false)}
                className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {eligibleDeliveredOrders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setOrderPickerOpen(false);
                    setSelectedOrderForReturn(order);
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E6B2C3] hover:border-[#C8557A] text-left transition-colors cursor-pointer"
                >
                  {order.items[0]?.img && (
                    <img
                      src={order.items[0].img}
                      alt={order.items[0]?.name}
                      className="size-12 rounded-lg object-cover border border-[#E6B2C3] shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#3E2329] truncate">
                      {order.id} · {order.items[0]?.name}
                    </p>
                    <p className="text-[11px] text-[#754E59]">
                      {order.date} · {formatINR(order.total)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ReturnRequestSheet
        order={selectedOrderForReturn}
        onClose={() => setSelectedOrderForReturn(null)}
        onSubmit={handleCreateReturn}
      />
    </div>
  );
};

export default Returns;