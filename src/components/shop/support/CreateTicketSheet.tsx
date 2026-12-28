import { useEffect, useState } from "react";
import { Headphones, X } from "lucide-react";
import { MOCK_ORDERS } from "@/components/shop/types/order";
import {
  SUPPORT_CATEGORIES,
  type CreateTicketPayload,
  type SupportCategory,
} from "@/components/shop/types/support";

interface CreateTicketSheetProps {
  open: boolean;
  defaultCategory?: SupportCategory;
  onClose: () => void;
  onSubmit: (payload: CreateTicketPayload) => void;
}

const CreateTicketSheet = ({
  open,
  defaultCategory,
  onClose,
  onSubmit,
}: CreateTicketSheetProps) => {
  const [category, setCategory] = useState<SupportCategory>("Orders & Delivery");
  const [orderId, setOrderId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    setCategory(defaultCategory ?? "Orders & Delivery");
    setOrderId("");
    setSubject("");
    setMessage("");
    setError(null);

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
  }, [open, defaultCategory, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.trim().length < 4) {
      setError("Please add a short subject for your issue.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please describe your issue in a few words so we can help fast.");
      return;
    }

    onSubmit({
      category,
      orderId: orderId || undefined,
      subject: subject.trim(),
      message: message.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Raise a support ticket"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#3E2329]/50 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[1.5rem] sm:rounded-[2rem] border-t sm:border border-[#E6B2C3] bg-[#FFF6F9] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-3 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        <span className="block sm:hidden w-9 h-1 rounded-full bg-[#DFB0C0] mx-auto" />

        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-base sm:text-lg font-serif font-semibold text-[#3E2329]">
            <Headphones className="w-4 h-4 text-[#B54368]" />
            Raise a Support Ticket
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support form"
            className="size-8 rounded-full bg-[#F8DCE6] flex items-center justify-center text-[#5C3640] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-[#FCE2EB] border border-[#DC819E] px-3 py-2 text-xs font-semibold text-[#962247]"
          >
            {error}
          </p>
        )}

        {/* Topic Category */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Topic
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SupportCategory)}
            className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-medium text-[#3E2329] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
          >
            {SUPPORT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        {/* Optional Order Selector */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Related Order (Optional)
          </span>
          <select
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3 text-xs sm:text-sm font-medium text-[#3E2329] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
          >
            <option value="">Not linked to a specific order</option>
            {MOCK_ORDERS.map((ord) => (
              <option key={ord.id} value={ord.id}>
                {ord.id} — {ord.items[0]?.name} ({ord.status})
              </option>
            ))}
          </select>
        </label>

        {/* Subject */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            Subject *
          </span>
          <input
            type="text"
            maxLength={100}
            placeholder="e.g. Pickup not attempted yet / UPI deduction"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              if (error) setError(null);
            }}
            className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
          />
        </label>

        {/* Message */}
        <label className="block space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]">
            How can we help? *
          </span>
          <textarea
            rows={3}
            maxLength={600}
            placeholder="Share relevant details (order/return ID, UPI UTR, or preferred delivery time)..."
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError(null);
            }}
            className="w-full rounded-xl border border-[#E2ADC0] bg-white p-3 text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] resize-none focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
          />
        </label>

        <button
          type="submit"
          className="w-full py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          Submit Ticket ♡
        </button>
      </form>
    </div>
  );
};

export default CreateTicketSheet;