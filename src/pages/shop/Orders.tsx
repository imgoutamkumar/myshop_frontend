import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import OrderCard from "@/components/shop/orders/OrderCard";
import ReturnRequestSheet from "@/components/shop/orders/ReturnRequestSheet";
import {
  formatINR,
  type OrderRecord,
  type ReturnRequestPayload,
} from "@/components/shop/types/order";

import {
  useCancelOrderMutation,
  useGetMyOrdersQuery,
  useLazyGetOrderInvoiceQuery,
  useRequestReturnMutation,
} from "@/redux/services/ordersApi";

type FilterTab = "All" | "Active" | "Delivered" | "Cancelled";

const FILTER_TABS: FilterTab[] = ["All", "Active", "Delivered", "Cancelled"];

interface BackendInvoice {
  InvoiceNumber?: string;
  invoice_number?: string;
  SellerGSTIN?: string;
  seller_gstin?: string;
  TaxableAmount?: number;
  taxable_amount?: number;
  CGSTAmount?: number;
  cgst_amount?: number;
  SGSTAmount?: number;
  sgst_amount?: number;
  IGSTAmount?: number;
  igst_amount?: number;
  TotalAmount?: number;
  total_amount?: number;
}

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

function mapOrderStatus(rawStatus: string, shipmentStatus?: string): OrderRecord["status"] {
  const s = (rawStatus || "").toLowerCase();
  const sh = (shipmentStatus || "").toLowerCase();

  if (s === "cancelled") return "Cancelled";
  if (s === "delivered") return "Delivered";
  if (sh.includes("out_for_delivery") || s === "out_for_delivery") {
    return "Out for Delivery";
  }
  if (s === "shipped" || sh.includes("transit") || sh.includes("picked")) {
    return "Shipped";
  }
  return "Processing";
}

function buildEtaText(status: OrderRecord["status"], courier?: string): string {
  switch (status) {
    case "Delivered":
      return "Delivered safely ♡";
    case "Cancelled":
      return "Order cancelled";
    case "Out for Delivery":
      return courier ? `Out for delivery via ${courier}` : "Out for delivery today";
    case "Shipped":
      return courier ? `In transit via ${courier}` : "In transit to your pincode";
    default:
      return "Preparing your handmade crochet parcel";
  }
}

// Handles Go's PascalCase structs as well as snake_case JSON payloads
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBackendOrder(raw: any): { record: OrderRecord; uuid: string } {
  const uuid = String(raw.ID ?? raw.id ?? "");
  const displayId = String(raw.OrderNumber ?? raw.order_number ?? uuid.slice(0, 8));
  const shipment = (raw.Shipments ?? raw.shipments)?.[0];
  const rawStatus = String(raw.Status ?? raw.status ?? "pending");
  const status = mapOrderStatus(rawStatus, shipment?.Status ?? shipment?.status);
  const courier = String(shipment?.CourierName ?? shipment?.courier_name ?? "");
  const trackingId = String(
    shipment?.AWBCode ?? shipment?.awb_code ?? "Pending AWB"
  );

  const rawItems = raw.OrderItems ?? raw.order_items ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = rawItems.map((oi: any) => {
    const unitPaise = Number(oi.ProductPrice ?? oi.product_price ?? 0);
    const variant = oi.Variant ?? oi.variant;
    const img =
      variant?.Images?.[0]?.ImageURL ??
      variant?.images?.[0]?.url ??
      oi.ImageURL ??
      "";
    return {
      id: String(oi.ID ?? oi.id ?? oi.VariantID ?? ""),
      productId: String(variant?.ProductID ?? variant?.product_id ?? ""),
      name: String(oi.ProductName ?? oi.product_name ?? "Crochet Piece"),
      variant: String(oi.SKU ?? oi.sku ?? "Standard"),
      qty: Number(oi.Quantity ?? oi.quantity ?? 1),
      price: Math.round((unitPaise / 100) * 100) / 100,
      img,
    };
  });

  const totalPaise = Number(raw.TotalAmount ?? raw.total_amount ?? 0);
  const total = Math.round((totalPaise / 100) * 100) / 100;
  const subtotal = items.reduce(
    (sum: number, i: { price: number; qty: number }) => sum + i.price * i.qty,
    0
  );
  const shippingFee = total > subtotal ? Math.round((total - subtotal) * 100) / 100 : 0;
  const discount = subtotal > total ? Math.round((subtotal - total) * 100) / 100 : 0;

  const addr = raw.Address ?? raw.address;
  const shippingName = String(addr?.FullName ?? addr?.full_name ?? "Customer");
  const shippingAddress = addr
    ? [
        addr.AddressLine1 ?? addr.address_line1,
        addr.AddressLine2 ?? addr.address_line2,
        addr.City ?? addr.city,
        addr.State ?? addr.state,
        addr.Pincode ?? addr.pincode,
      ]
        .filter(Boolean)
        .join(", ")
    : "Saved delivery address";

  const createdAt = raw.CreatedAt ?? raw.created_at;
  const dateStr = createdAt
    ? new Date(createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  const payMethod = String(raw.PaymentMethod ?? raw.payment_method ?? "prepaid");

  const record = {
    id: displayId,
    date: dateStr,
    status,
    trackingId,
    courier: courier || "Shiprocket",
    etaText: buildEtaText(status, courier),
    paymentMethod:
      payMethod.toLowerCase() === "cod" ? "Cash on Delivery" : "Prepaid · Razorpay",
    shippingName,
    shippingAddress,
    subtotal: subtotal || total,
    discount,
    shippingFee,
    total,
    items,
  } as unknown as OrderRecord;

  return { record, uuid };
}

/** XSS-safe printable GST Tax Invoice hydrated from GET /orders/:id/invoice */
function openPrintableInvoice(order: OrderRecord, invoice?: BackendInvoice | null) {
  const win = window.open("", "_blank", "width=760,height=840");
  if (!win) return;

  const invNumber =
    invoice?.InvoiceNumber || invoice?.invoice_number || `INV-${order.id}`;
  const sellerGstin = invoice?.SellerGSTIN || invoice?.seller_gstin || "";
  const cgst = Math.round(((invoice?.CGSTAmount ?? invoice?.cgst_amount ?? 0) / 100) * 100) / 100;
  const sgst = Math.round(((invoice?.SGSTAmount ?? invoice?.sgst_amount ?? 0) / 100) / 100);
  const igst = Math.round(((invoice?.IGSTAmount ?? invoice?.igst_amount ?? 0) / 100) * 100) / 100;
  const taxable =
    invoice && (invoice.TaxableAmount ?? invoice.taxable_amount) != null
      ? Math.round((((invoice.TaxableAmount ?? invoice.taxable_amount) || 0) / 100) * 100) / 100
      : null;

  const rows = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #f0d4df;">${escapeHtml(i.name)}<br/><small style="color:#754E59">${escapeHtml(i.variant)}</small></td>
        <td style="padding:10px 8px;border-bottom:1px solid #f0d4df;text-align:center;">${Number(i.qty)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #f0d4df;text-align:right;">${escapeHtml(formatINR(i.price * i.qty))}</td>
      </tr>`
    )
    .join("");

  const taxLines =
    taxable !== null
      ? `
      <div>Taxable Value: ${escapeHtml(formatINR(taxable))}</div>
      ${cgst > 0 ? `<div>CGST: ${escapeHtml(formatINR(cgst))}</div>` : ""}
      ${sgst > 0 ? `<div>SGST: ${escapeHtml(formatINR(sgst))}</div>` : ""}
      ${igst > 0 ? `<div>IGST: ${escapeHtml(formatINR(igst))}</div>` : ""}
      `
      : `
      <div>Subtotal: ${escapeHtml(formatINR(order.subtotal))}</div>
      ${order.discount > 0 ? `<div>Discount: -${escapeHtml(formatINR(order.discount))}</div>` : ""}
      <div>Shipping: ${order.shippingFee === 0 ? "Free" : escapeHtml(formatINR(order.shippingFee))}</div>
      `;

  win.document.write(`<!doctype html>
<html>
  <head><title>Invoice ${escapeHtml(invNumber)} - PikaPika</title></head>
  <body style="font-family:system-ui,sans-serif;color:#3E2329;padding:32px;max-width:680px;margin:auto;">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #E8B7C7;padding-bottom:14px;">
      <div>
        <h1 style="margin:0;color:#9E385A;">PikaPika Crochet Atelier</h1>
        <small style="color:#754E59;">Tax Invoice · ${escapeHtml(invNumber)} (Order ${escapeHtml(order.id)})</small>
        ${sellerGstin ? `<div style="font-size:11px;color:#754E59;">GSTIN: ${escapeHtml(sellerGstin)}</div>` : ""}
      </div>
      <div style="text-align:right;font-size:13px;">
        <div><strong>Date:</strong> ${escapeHtml(order.date)}</div>
        <div><strong>Payment:</strong> ${escapeHtml(order.paymentMethod)}</div>
      </div>
    </div>
    <p style="font-size:13px;margin:16px 0;">
      <strong>Ship To:</strong> ${escapeHtml(order.shippingName)}<br/>
      ${escapeHtml(order.shippingAddress)}
    </p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:12px;">
      <thead>
        <tr style="background:#FAE8EF;">
          <th style="text-align:left;padding:8px;">Item</th>
          <th style="text-align:center;padding:8px;">Qty</th>
          <th style="text-align:right;padding:8px;">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div style="margin-top:18px;text-align:right;font-size:14px;line-height:1.7;">
      ${taxLines}
      <div style="font-size:17px;font-weight:700;color:#9E385A;margin-top:4px;">Total Paid: ${escapeHtml(formatINR(order.total))}</div>
    </div>
    <script>window.onload = () => window.print();</script>
  </body>
</html>`);
  win.document.close();
}

const Orders = () => {
  const {
    data: ordersData,
    isLoading,
    isError,
    refetch,
  } = useGetMyOrdersQuery({ limit: 50 });

  const [cancelOrderMutation] = useCancelOrderMutation();
  const [requestReturnMutation] = useRequestReturnMutation();
  const [fetchInvoice] = useLazyGetOrderInvoiceQuery();

  const { orders, uuidByDisplayId } = useMemo(() => {
    const rawList = ordersData?.orders ?? [];
    const mapped: OrderRecord[] = [];
    const idMap: Record<string, string> = {};

    for (const raw of rawList) {
      const { record, uuid } = mapBackendOrder(raw);
      mapped.push(record);
      idMap[record.id] = uuid;
    }
    return { orders: mapped, uuidByDisplayId: idMap };
  }, [ordersData?.orders]);

  const [activeFilter, setActiveFilter] = useState<FilterTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [returnTargetOrder, setReturnTargetOrder] =
    useState<OrderRecord | null>(null);
  const [returnedOrderIds, setReturnedOrderIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-expand the newest order once data loads
  useEffect(() => {
    if (!expandedOrderId && orders.length > 0) {
      setExpandedOrderId(orders[0].id);
    }
  }, [orders, expandedOrderId]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const counts = useMemo(
    () => ({
      All: orders.length,
      Active: orders.filter(
        (o) =>
          o.status === "Processing" ||
          o.status === "Shipped" ||
          o.status === "Out for Delivery"
      ).length,
      Delivered: orders.filter((o) => o.status === "Delivered").length,
      Cancelled: orders.filter((o) => o.status === "Cancelled").length,
    }),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      if (activeFilter === "Active") {
        if (order.status === "Delivered" || order.status === "Cancelled") {
          return false;
        }
      } else if (activeFilter !== "All" && order.status !== activeFilter) {
        return false;
      }

      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.trackingId.toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [orders, activeFilter, searchQuery]);

  const handleCancelOrder = async (displayId: string) => {
    const realUuid = uuidByDisplayId[displayId] ?? displayId;
    try {
      await cancelOrderMutation({
        orderId: realUuid,
        reason: "Cancelled by customer",
      }).unwrap();
      setToastMessage(`Order ${displayId} cancelled.`);
    } catch (err) {
      setToastMessage(
        getApiError(err, "Order cannot be cancelled once picked up by courier.")
      );
    }
  };

  const handleReturnSubmit = async (payload: ReturnRequestPayload) => {
    const realUuid = uuidByDisplayId[payload.orderId] ?? payload.orderId;
    const details = payload as ReturnRequestPayload & {
      reason?: string;
      notes?: string;
      comment?: string;
    };
    const reasonText = [details.reason, details.notes || details.comment]
      .filter(Boolean)
      .join(" — ") || "Customer return request";

    try {
      await requestReturnMutation({
        order_id: realUuid,
        reason: reasonText,
      }).unwrap();
      setReturnedOrderIds((prev) =>
        prev.includes(payload.orderId) ? prev : [...prev, payload.orderId]
      );
      setReturnTargetOrder(null);
      setToastMessage(`Return requested for ${payload.orderId} ♡`);
    } catch (err) {
      setToastMessage(
        getApiError(err, "Could not submit return request right now.")
      );
    }
  };

  const handleDownloadInvoice = async (order: OrderRecord) => {
    const realUuid = uuidByDisplayId[order.id] ?? order.id;
    try {
      const invoice = await fetchInvoice({ orderId: realUuid }).unwrap();
      openPrintableInvoice(order, invoice);
    } catch {
      // Fallback to basic printable slip if invoice endpoint is unavailable
      openPrintableInvoice(order, null);
    }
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

      <div className="relative z-10 max-w-4xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-14 sm:pb-20 space-y-2.5 sm:space-y-5">
        {/* ==================== COMPACT APP HEADER ==================== */}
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
                    My Orders
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] sm:text-xs font-bold text-[#9E385A]">
                    {orders.length}
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Live Shiprocket tracking, GST invoices &amp; quick returns
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/shop/returns"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 rounded-full bg-[#FAE8EF] hover:bg-[#F5D3DF] border border-[#E5B2C3] text-[11px] sm:text-xs font-bold text-[#9E385A]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Returns</span>
              </Link>

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={searchOpen ? "Close search" : "Search orders"}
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
                placeholder="Search by Order ID, AWB tracking ID, or item..."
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

        {/* ==================== LOADING / ERROR / ORDER LIST ==================== */}
        {isLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Loading your orders...
            </p>
          </section>
        ) : isError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2.5">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Unable to load your orders right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </section>
        ) : filteredOrders.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-12 text-center shadow-[0_10px_28px_rgba(166,64,98,0.11)]">
            <div className="mx-auto mb-3 size-12 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-[#B54368]" />
            </div>
            <h2 className="text-lg font-serif font-semibold text-[#3E2329]">
              No matching orders
            </h2>
            <p className="text-xs sm:text-sm text-[#754E59] mt-1 mb-5">
              {searchQuery || activeFilter !== "All"
                ? "Try switching filters or clearing your search."
                : "When you place an order, you can track every step right here."}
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
                Show All Orders
              </button>
            ) : (
              <Link
                to="/shop/products"
                className="inline-flex px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm"
              >
                Start Shopping ✦
              </Link>
            )}
          </section>
        ) : (
          <main className="space-y-2.5 sm:space-y-4">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                isTrackingOpen={expandedOrderId === order.id}
                hasReturnRequested={returnedOrderIds.includes(order.id)}
                onToggleTrack={() =>
                  setExpandedOrderId((prev) =>
                    prev === order.id ? null : order.id
                  )
                }
                onDownloadInvoice={handleDownloadInvoice}
                onRequestReturn={setReturnTargetOrder}
                onCancelOrder={handleCancelOrder}
                onCopyTracking={(id) =>
                  setToastMessage(`Tracking ID ${id} copied!`)
                }
              />
            ))}
          </main>
        )}
      </div>

      <ReturnRequestSheet
        order={returnTargetOrder}
        onClose={() => setReturnTargetOrder(null)}
        onSubmit={handleReturnSubmit}
      />
    </div>
  );
};

export default Orders;