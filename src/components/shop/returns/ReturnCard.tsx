import { Link } from "react-router-dom";
import {
  ChevronDown,
  FileText,
  HelpCircle,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import { RETURN_STATUS_STYLES, type ReturnRecord } from "@/components/shop/types/return";
import ReturnPickupTimeline from "./ReturnPickupTimeline";

interface ReturnCardProps {
  record: ReturnRecord;
  isTrackingOpen: boolean;
  onToggleTrack: () => void;
  onCancelReturn: (returnId: string) => void;
  onViewCreditNote: (record: ReturnRecord) => void;
  onCopyCode: (label: string, value: string) => void;
}

const ReturnCard = ({
  record,
  isTrackingOpen,
  onToggleTrack,
  onCancelReturn,
  onViewCreditNote,
  onCopyCode,
}: ReturnCardProps) => {
  const productHref = record.variantId
    ? `/shop/product/${record.productId}?v=${record.variantId}`
    : `/shop/product/${record.productId}`;

  const canCancel =
    record.status === "Requested" || record.status === "Pickup Scheduled";

  return (
    <article className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(166,64,98,0.11)] overflow-hidden">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAE8EF]/80 px-3 py-2 sm:px-5 sm:py-3 border-b border-[#EBC1CF]">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs">
          <span className="font-bold text-xs sm:text-sm text-[#3E2329]">
            {record.id}
          </span>
          <span className="text-[#754E59] font-medium">
            Order {record.orderId}
          </span>
          <span className="hidden sm:inline text-[#9E7581]">·</span>
          <span className="hidden sm:inline text-[#754E59] font-medium">
            {record.requestedAt}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold border ${
              RETURN_STATUS_STYLES[record.status]
            }`}
          >
            {record.status}
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#3E2329]">
            {formatINR(record.refundAmount)}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-2.5 sm:p-4 space-y-2.5 sm:space-y-3">
        {/* Returned Item Summary */}
        <div className="flex items-start gap-2.5 sm:gap-3.5">
          <Link to={productHref} className="shrink-0">
            <img
              src={record.itemImg}
              alt={record.itemName}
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
              {record.itemName}
            </Link>
            <p className="text-[11px] sm:text-xs text-[#754E59]">
              {record.itemVariant} · Reason: {record.reason}
            </p>
            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAE8EF] border border-[#EBC1CF] text-[10px] font-bold text-[#8C3554]">
              <Wallet className="w-2.5 h-2.5" />
              <span>Refund to {record.refundMethod}</span>
            </div>
          </div>
        </div>

        {/* Status Note + Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-dashed border-[#E6B2C3]">
          <p className="text-[11px] sm:text-xs font-semibold text-[#9E385A] inline-flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span>{record.etaText}</span>
          </p>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {record.status !== "Cancelled" && (
              <button
                type="button"
                onClick={onToggleTrack}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
              >
                <span>{isTrackingOpen ? "Hide Status" : "Track Pickup"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isTrackingOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}

            {record.status === "Refunded" && (
              <button
                type="button"
                onClick={() => onViewCreditNote(record)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E2ADC0] hover:bg-[#F8DCE6] text-[#5C3640] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3 text-[#B54368]" />
                Refund Slip
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancelReturn(record.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
              >
                <XCircle className="w-3 h-3" />
                Cancel Return
              </button>
            )}

            <Link
              to="/support"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FAE8EF] hover:bg-[#F3CAD8] text-[#6E4450] text-[11px] sm:text-xs font-bold transition-colors"
            >
              <HelpCircle className="w-3 h-3 text-[#A63A5F]" />
              Help
            </Link>
          </div>
        </div>

        {/* Live Pickup & Refund Stepper */}
        {isTrackingOpen && (
          <ReturnPickupTimeline record={record} onCopyCode={onCopyCode} />
        )}
      </div>
    </article>
  );
};

export default ReturnCard;