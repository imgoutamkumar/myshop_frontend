import { useEffect, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import {
  formatINR,
  type OrderRecord,
  type ReturnRequestPayload,
} from "@/components/shop/types/order";

const RETURN_REASONS = [
  "Size or fit issue",
  "Color different than expected",
  "Received damaged or defective item",
  "Wrong item delivered",
  "Changed my mind",
];

interface ReturnRequestSheetProps {
  order: OrderRecord | null;
  onClose: () => void;
  onSubmit: (payload: ReturnRequestPayload) => void;
}

const ReturnRequestSheet = ({
  order,
  onClose,
  onSubmit,
}: ReturnRequestSheetProps) => {
  const [selectedItem, setSelectedItem] = useState("");
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [refundMethod, setRefundMethod] = useState<
    ReturnRequestPayload["refundMethod"]
  >("Original Payment Method");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!order) return;
    setSelectedItem(order.items[0]?.name ?? "All items");
    setReason(RETURN_REASONS[0]);
    setRefundMethod("Original Payment Method");
    setNote("");

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [order, onClose]);

  if (!order) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      orderId: order.id,
      itemName: selectedItem,
      reason,
      refundMethod,
      note: note.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Request return for ${order.id}`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full sm:max-w-md rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-[#E6B2C3] bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />

        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-1.5 text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
            <RotateCcw className="w-4 h-4 text-[#B54368]" />
            Return · {order.id}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close return dialog"
            className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center text-[#5C3640] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Item Picker (shown when order has multiple items) */}
        {order.items.length > 1 && (
          <label className="block space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
              Item to Return
            </span>
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-medium text-[#3E2329]"
            >
              {order.items.map((item) => (
                <option key={item.productId} value={item.name}>
                  {item.name} ({formatINR(item.price)})
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Reason */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Reason for Return
          </span>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-medium text-[#3E2329]"
          >
            {RETURN_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        {/* Refund Mode */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Refund Method
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                "Original Payment Method",
                "PikaPika Store Credit",
              ] as const
            ).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setRefundMethod(method)}
                className={`px-3.5 py-2 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                  refundMethod === method
                    ? "border-[#C8557A] bg-[#F8D7E3] text-[#3E2329]"
                    : "border-[#E2ADC0] bg-white text-[#6E4450]"
                }`}
              >
                {method}
                {method === "PikaPika Store Credit" && (
                  <span className="ml-1.5 text-[10px] text-[#9E385A]">
                    (Instant)
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={2}
          placeholder="Pickup instructions or issue note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-xl border border-[#E2ADC0] bg-white p-2.5 text-xs sm:text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
        />

        <button
          type="submit"
          className="w-full py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          Confirm Return ({formatINR(order.total)})
        </button>
      </form>
    </div>
  );
};

export default ReturnRequestSheet;