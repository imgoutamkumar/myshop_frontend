import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  RefreshCw,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import {
  formatINR,
  ORDER_STATUS_STYLES,
  type OrderRecord,
} from "@/components/shop/types/order";
import OrderTrackingTimeline from "./OrderTrackingTimeline";

interface OrderCardProps {
  order: OrderRecord;
  isTrackingOpen: boolean;
  hasReturnRequested: boolean;
  onToggleTrack: () => void;
  onDownloadInvoice: (order: OrderRecord) => void;
  onRequestReturn: (order: OrderRecord) => void;
  onCancelOrder: (orderId: string) => void;
  onCopyTracking: (trackingId: string) => void;
}

const OrderCard = ({
  order,
  isTrackingOpen,
  hasReturnRequested,
  onToggleTrack,
  onDownloadInvoice,
  onRequestReturn,
  onCancelOrder,
  onCopyTracking,
}: OrderCardProps) => {
  return (
    <article className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(166,64,98,0.11)] overflow-hidden">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAE8EF]/80 px-3 py-2 sm:px-5 sm:py-3 border-b border-[#EBC1CF]">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs">
          <span className="font-bold text-xs sm:text-sm text-[#3E2329]">
            {order.id}
          </span>
          <span className="text-[#754E59] font-medium">{order.date}</span>
          <span className="hidden sm:inline text-[#9E7581]">·</span>
          <span className="hidden sm:inline text-[#754E59] font-medium">
            {order.paymentMethod}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold border ${
              ORDER_STATUS_STYLES[order.status]
            }`}
          >
            {order.status}
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#3E2329]">
            {formatINR(order.total)}
          </span>
        </div>
      </div>

      {/* Body: Ordered Items + Footer Actions */}
      <div className="p-2.5 sm:p-4 space-y-2.5 sm:space-y-3">
        <div className="divide-y divide-[#EBC1CF]/60">
          {order.items.map((item) => {
            const productHref = item.variantId
              ? `/shop/product/${item.productId}?v=${item.variantId}`
              : `/shop/product/${item.productId}`;

            return (
              <div
                key={`${order.id}-${item.productId}`}
                className="flex items-center gap-2.5 sm:gap-3.5 py-2 first:pt-0 last:pb-0"
              >
                <Link to={productHref} className="shrink-0">
                  <img
                    src={item.img}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="size-14 sm:size-16 rounded-xl object-cover border border-[#E6B2C3] bg-[#F7DCE6]"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={productHref}
                    className="text-xs sm:text-sm font-bold text-[#3E2329] hover:text-[#B54368] transition-colors line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[11px] sm:text-xs text-[#754E59]">
                    {item.variant} · Qty {item.qty}
                  </p>
                  <p className="text-xs font-bold text-[#5C3640] mt-0.5">
                    {formatINR(item.price)}
                  </p>
                </div>

                <Link
                  to={productHref}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-3 rounded-full bg-[#F8DCE6] hover:bg-[#F3CAD8] text-[10px] sm:text-[11px] font-bold text-[#4A2B33] transition-colors"
                >
                  <RefreshCw className="w-3 h-3 text-[#A63A5F]" />
                  <span className="hidden sm:inline">Buy Again</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* ETA + Action Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-dashed border-[#E6B2C3]">
          <p className="text-[11px] sm:text-xs font-semibold text-[#9E385A] inline-flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span>{order.etaText}</span>
          </p>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Track Shipment Button */}
            {order.status !== "Cancelled" && (
              <button
                type="button"
                onClick={onToggleTrack}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
              >
                <span>{isTrackingOpen ? "Hide Track" : "Track"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isTrackingOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}

            {/* Invoice Button */}
            <button
              type="button"
              onClick={() => onDownloadInvoice(order)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E2ADC0] hover:bg-[#F8DCE6] text-[#5C3640] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
            >
              <FileText className="w-3 h-3 text-[#B54368]" />
              Invoice
            </button>

            {/* Return Trigger (Delivered orders only) */}
            {order.status === "Delivered" &&
              (hasReturnRequested ? (
                <Link
                  to="/shop/returns"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] sm:text-xs font-bold"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Return Active
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => onRequestReturn(order)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#DF9FB5] text-[#9E385A] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Return
                </button>
              ))}

            {/* Cancel Trigger (Processing orders only) */}
            {order.status === "Processing" && (
              <button
                type="button"
                onClick={() => onCancelOrder(order.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
              >
                <XCircle className="w-3 h-3" />
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Live Tracking Stepper */}
        {isTrackingOpen && (
          <OrderTrackingTimeline
            order={order}
            onCopyTracking={onCopyTracking}
          />
        )}
      </div>
    </article>
  );
};

export default OrderCard;