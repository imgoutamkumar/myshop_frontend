import { useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Copy,
  KeyRound,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { RETURN_STEPS, type ReturnRecord } from "@/components/shop/types/return";

interface ReturnPickupTimelineProps {
  record: ReturnRecord;
  onCopyCode?: (label: string, value: string) => void;
}

const ReturnPickupTimeline = ({
  record,
  onCopyCode,
}: ReturnPickupTimelineProps) => {
  const [showLog, setShowLog] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (record.status === "Cancelled") return null;

  const activeIndex = RETURN_STEPS.indexOf(record.status);
  const progressPercent =
    activeIndex <= 0 ? 0 : (activeIndex / (RETURN_STEPS.length - 1)) * 100;

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
    setCopiedKey(label);
    onCopyCode?.(label, value);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="rounded-xl sm:rounded-2xl bg-[#FAE8EF]/75 border border-[#EBC1CF] p-3 sm:p-4 space-y-3">
      {/* Pickup OTP Callout (shown when courier pickup is active) */}
      {record.status === "Pickup Scheduled" && record.pickupOtp && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/95 border border-[#DF9FB5] px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="size-7 rounded-lg bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
              <KeyRound className="w-3.5 h-3.5 text-[#B54368]" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C5B6A] leading-tight">
                Doorstep Pickup OTP
              </p>
              <p className="text-xs font-semibold text-[#5C3640] truncate">
                {record.pickupSlot || "Share only when handing parcel"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleCopy("Pickup OTP", record.pickupOtp!)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#46242E] text-[#FFF5F8] text-xs font-extrabold tracking-widest cursor-pointer"
          >
            <span>{record.pickupOtp}</span>
            {copiedKey === "Pickup OTP" ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-[#FF9EB8]" />
            )}
          </button>
        </div>
      )}

      {/* Refund Reference Pill (shown once refunded) */}
      {record.status === "Refunded" && record.refundRefId && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50/90 border border-emerald-200 px-3 py-2 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            Refund Ref: {record.refundRefId}
          </span>
          <button
            type="button"
            onClick={() => handleCopy("Refund Ref", record.refundRefId!)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-emerald-200 text-[10px] font-bold text-emerald-800 cursor-pointer"
          >
            {copiedKey === "Refund Ref" ? (
              <>
                <Check className="w-2.5 h-2.5" />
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
      )}

      {/* 4-Step Progress Bar */}
      <div className="relative pt-1">
        <div className="absolute left-[12%] right-[12%] top-[18px] sm:top-[20px] h-1 rounded-full bg-[#E9C3D0] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="relative z-10 grid grid-cols-4 gap-1">
          {RETURN_STEPS.map((step, idx) => {
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            const StepIcon =
              idx === 0
                ? Clock
                : idx === 1
                ? Truck
                : idx === 2
                ? ClipboardCheck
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
                  {step === "Pickup Scheduled" ? "Pickup" : step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Collapsible Pickup & Warehouse QC Log */}
      {record.checkpoints.length > 0 && (
        <div className="pt-2 border-t border-dashed border-[#E3B0C1]">
          <button
            type="button"
            onClick={() => setShowLog((prev) => !prev)}
            className="flex items-center justify-between w-full text-[11px] font-bold text-[#9E385A] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {showLog ? "Hide pickup & QC log" : "View pickup & QC log"} (
              {record.checkpoints.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showLog ? "rotate-180" : ""
              }`}
            />
          </button>

          {showLog && (
            <ol className="mt-2.5 space-y-2.5 pl-1">
              {[...record.checkpoints].reverse().map((cp, idx) => (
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

export default ReturnPickupTimeline;