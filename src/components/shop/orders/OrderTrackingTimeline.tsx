import { useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  MapPin,
  Package,
  Truck,
} from "lucide-react";
import { ORDER_STEPS, type OrderRecord } from "@/components/shop/types/order";

interface OrderTrackingTimelineProps {
  order: OrderRecord;
  onCopyTracking?: (trackingId: string) => void;
}

const OrderTrackingTimeline = ({
  order,
  onCopyTracking,
}: OrderTrackingTimelineProps) => {
  const [copied, setCopied] = useState(false);
  const [showLog, setShowLog] = useState(false);

  if (order.status === "Cancelled") return null;

  const activeIndex = ORDER_STEPS.indexOf(order.status);
  const progressPercent =
    activeIndex <= 0 ? 0 : (activeIndex / (ORDER_STEPS.length - 1)) * 100;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.trackingId);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
    setCopied(true);
    onCopyTracking?.(order.trackingId);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-xl sm:rounded-2xl bg-[#FAE8EF]/75 border border-[#EBC1CF] p-3 sm:p-4 space-y-3">
      {/* Tracking ID + Courier Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-bold text-[#3E2329] truncate">
            {order.trackingId}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy tracking ID"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#E2ADC0] text-[10px] font-bold text-[#9E385A] hover:bg-[#F8DCE6] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-2.5 h-2.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-2.5 h-2.5" />
                Copy
              </>
            )}
          </button>
        </div>
        <span className="text-[#754E59] font-semibold truncate">
          {order.courier}
        </span>
      </div>

      {/* 4-Step Live Progress Bar */}
      <div className="relative pt-1">
        {/* Background + Active Track Line */}
        <div className="absolute left-[12%] right-[12%] top-[18px] sm:top-[20px] h-1 rounded-full bg-[#E9C3D0] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="relative z-10 grid grid-cols-4 gap-1">
          {ORDER_STEPS.map((step, idx) => {
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            const StepIcon =
              idx === 0
                ? Clock
                : idx === 1
                ? Package
                : idx === 2
                ? Truck
                : CheckCircle2;

            return (
              <div
                key={step}
                className="flex flex-col items-center text-center gap-1.5"
              >
                <span
                  className={`size-7 sm:size-8 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCompleted
                      ? "bg-[#C8557A] border-[#C8557A] text-white shadow-sm"
                      : "bg-[#FFF6F9] border-[#E2ADC0] text-[#B58996]"
                  } ${isCurrent ? "ring-4 ring-[#C8557A]/20 scale-105" : ""}`}
                >
                  <StepIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
                <span
                  className={`text-[9px] sm:text-[11px] font-bold leading-tight ${
                    isCompleted ? "text-[#3E2329]" : "text-[#9E7581]"
                  }`}
                >
                  {step === "Out for Delivery" ? "Out for Delivery" : step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Collapsible Warehouse & Transit Checkpoints */}
      {order.checkpoints.length > 0 && (
        <div className="pt-2 border-t border-dashed border-[#E3B0C1]">
          <button
            type="button"
            onClick={() => setShowLog((prev) => !prev)}
            className="flex items-center justify-between w-full text-[11px] font-bold text-[#9E385A] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {showLog ? "Hide shipment updates" : "View shipment updates"} (
              {order.checkpoints.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showLog ? "rotate-180" : ""
              }`}
            />
          </button>

          {showLog && (
            <ol className="mt-2.5 space-y-2.5 pl-1">
              {[...order.checkpoints].reverse().map((cp, idx) => (
                <li key={cp.id} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`mt-1 size-2 rounded-full shrink-0 ${
                      idx === 0
                        ? "bg-[#C8557A] ring-4 ring-[#C8557A]/20"
                        : cp.completed
                        ? "bg-[#9E385A]"
                        : "bg-[#DFB0C0]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-bold text-[#3E2329] text-[11px] sm:text-xs">
                        {cp.status}
                      </p>
                      <span className="text-[10px] text-[#8C6570] shrink-0">
                        {cp.timestamp}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-[#754E59]">
                      {cp.location}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderTrackingTimeline;