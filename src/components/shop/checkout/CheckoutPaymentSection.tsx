import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Wallet,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import {
  COD_HANDLING_FEE,
  COD_MAX_ORDER_VALUE,
  formatCardExpiry,
  formatCardNumber,
  isValidUpiId,
  type CardPaymentState,
  type PaymentMethod,
  type UpiPaymentState,
} from "@/components/shop/types/checkout";

interface CheckoutPaymentSectionProps {
  paymentMethod: PaymentMethod;
  payableAmount: number;
  orderValueBeforeCredit: number;
  upi: UpiPaymentState;
  card: CardPaymentState;
  paymentError: string | null;
  onChangeMethod: (method: PaymentMethod) => void;
  onChangeUpi: (next: UpiPaymentState) => void;
  onChangeCard: (next: CardPaymentState) => void;
}

const UPI_APPS: { id: UpiPaymentState["app"]; label: string; suffix: string }[] = [
  { id: "gpay", label: "Google Pay", suffix: "@okaxis" },
  { id: "phonepe", label: "PhonePe", suffix: "@ybl" },
  { id: "paytm", label: "Paytm UPI", suffix: "@paytm" },
  { id: "other", label: "Other UPI", suffix: "" },
];

const CheckoutPaymentSection = ({
  paymentMethod,
  payableAmount,
  orderValueBeforeCredit,
  upi,
  card,
  paymentError,
  onChangeMethod,
  onChangeUpi,
  onChangeCard,
}: CheckoutPaymentSectionProps) => {
  const codAllowed = orderValueBeforeCredit <= COD_MAX_ORDER_VALUE;

  // Fully covered by PikaPika Store Credit
  if (payableAmount <= 0) {
    return (
      <section className="rounded-2xl sm:rounded-[1.75rem] border border-emerald-300 bg-emerald-50/90 p-4 sm:p-5 shadow-xs flex items-center gap-3">
        <span className="size-10 rounded-xl bg-white border border-emerald-200 flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5 text-emerald-700" />
        </span>
        <div>
          <h2 className="text-sm sm:text-base font-serif font-semibold text-emerald-950">
            2. Fully Covered by Store Credit
          </h2>
          <p className="text-xs text-emerald-800">
            ₹0 payable online. Tap Place Order to confirm immediately.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="size-8 sm:size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4 text-[#B54368]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329] leading-tight">
              2. Payment Method
            </h2>
            <p className="text-[11px] text-[#754E59] truncate">
              256-bit encrypted Indian UPI, Card & Cash on Delivery
            </p>
          </div>
        </div>

        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] font-bold text-[#9E385A]">
          Secure
        </span>
      </div>

      {paymentError && (
        <p
          role="alert"
          className="rounded-xl bg-[#FCE2EB] border border-[#DC819E] px-3 py-2 text-xs font-semibold text-[#962247]"
        >
          {paymentError}
        </p>
      )}

      {/* Method Selector Tabs */}
      <div
        role="radiogroup"
        aria-label="Choose payment method"
        className="grid grid-cols-3 gap-2"
      >
        {(
          [
            { id: "upi", label: "UPI", sub: "Instant", icon: Smartphone },
            { id: "card", label: "Card", sub: "Debit / Credit", icon: CreditCard },
            {
              id: "cod",
              label: "COD",
              sub: codAllowed ? `+₹${COD_HANDLING_FEE}` : "Max ₹5k",
              icon: Banknote,
            },
          ] as const
        ).map((opt) => {
          const Icon = opt.icon;
          const isSelected = paymentMethod === opt.id;
          const disabled = opt.id === "cod" && !codAllowed;

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onChangeMethod(opt.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-2.5 px-2 rounded-2xl border text-center transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isSelected
                  ? "bg-[#46242E] border-[#46242E] text-[#FFF5F8] shadow-sm ring-2 ring-[#C8557A]/30"
                  : "bg-white/90 border-[#E3B0C1] text-[#4A2B33] hover:bg-[#FAE8EF]"
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${
                  isSelected ? "text-[#FF9EB8]" : "text-[#B54368]"
                }`}
              />
              <span className="text-xs font-bold leading-tight">
                {opt.label}
              </span>
              <span
                className={`text-[9px] font-semibold ${
                  isSelected ? "text-[#FFE6EE]/80" : "text-[#8C6570]"
                }`}
              >
                {opt.sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* PANEL 1: UPI */}
      {paymentMethod === "upi" && (
        <div className="rounded-xl sm:rounded-2xl bg-[#FAE8EF]/70 border border-[#EBC1CF] p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {UPI_APPS.map((app) => {
              const active = upi.app === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    const baseHandle = upi.vpa.split("@")[0];
                    const nextVpa =
                      baseHandle && app.suffix
                        ? `${baseHandle}${app.suffix}`
                        : upi.vpa;
                    onChangeUpi({ app: app.id, vpa: nextVpa });
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C8557A] border-[#C8557A] text-white shadow-xs"
                      : "bg-white border-[#E2ADC0] text-[#5C3640] hover:bg-[#FFF6F9]"
                  }`}
                >
                  {app.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="checkout-upi"
              className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Enter UPI ID (VPA)
            </label>
            <div className="relative">
              <input
                id="checkout-upi"
                type="text"
                autoComplete="off"
                placeholder="yourname@okaxis or 9876543210@ybl"
                value={upi.vpa}
                onChange={(e) =>
                  onChangeUpi({ ...upi, vpa: e.target.value.trim() })
                }
                className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white pl-3.5 pr-9 text-xs sm:text-sm font-semibold text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              {isValidUpiId(upi.vpa) && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
            </div>
            <p className="text-[10px] font-medium text-[#754E59]">
              A collect request for {formatINR(payableAmount)} will be sent to
              your UPI app.
            </p>
          </div>
        </div>
      )}

      {/* PANEL 2: DEBIT / CREDIT CARD */}
      {paymentMethod === "card" && (
        <div className="rounded-xl sm:rounded-2xl bg-[#FAE8EF]/70 border border-[#EBC1CF] p-3 sm:p-4 grid grid-cols-2 gap-2.5">
          <div className="col-span-2 space-y-1">
            <label
              htmlFor="card-number"
              className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Card Number
            </label>
            <input
              id="card-number"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="4111 2222 3333 4444"
              value={card.number}
              onChange={(e) =>
                onChangeCard({
                  ...card,
                  number: formatCardNumber(e.target.value),
                })
              }
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-xs sm:text-sm font-semibold tracking-wider tabular-nums text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
            />
          </div>

          <div className="col-span-2 space-y-1">
            <label
              htmlFor="card-name"
              className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Name on Card
            </label>
            <input
              id="card-name"
              type="text"
              autoComplete="cc-name"
              placeholder="Cardholder full name"
              value={card.name}
              onChange={(e) => onChangeCard({ ...card, name: e.target.value })}
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-xs sm:text-sm font-semibold text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="card-expiry"
              className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              Expiry (MM/YY)
            </label>
            <input
              id="card-expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              maxLength={5}
              placeholder="08/29"
              value={card.expiry}
              onChange={(e) =>
                onChangeCard({
                  ...card,
                  expiry: formatCardExpiry(e.target.value),
                })
              }
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-xs sm:text-sm font-semibold tabular-nums text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="card-cvv"
              className="text-[10px] font-bold uppercase tracking-wider text-[#6E4450]"
            >
              CVV
            </label>
            <input
              id="card-cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              placeholder="•••"
              value={card.cvv}
              onChange={(e) =>
                onChangeCard({
                  ...card,
                  cvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                })
              }
              className="w-full h-10 rounded-xl border border-[#E2ADC0] bg-white px-3.5 text-xs sm:text-sm font-semibold tabular-nums text-[#3E2329] placeholder:text-[#A47D88] focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
            />
          </div>
        </div>
      )}

      {/* PANEL 3: CASH ON DELIVERY */}
      {paymentMethod === "cod" && (
        <div className="rounded-xl sm:rounded-2xl bg-[#FAE8EF]/70 border border-[#EBC1CF] p-3.5 space-y-1.5">
          <p className="text-xs sm:text-sm font-bold text-[#3E2329]">
            Pay by Cash or UPI QR at Doorstep
          </p>
          <p className="text-[11px] sm:text-xs text-[#6E4D55] leading-relaxed">
            A small {formatINR(COD_HANDLING_FEE)} COD convenience fee applies.
            You can also scan the delivery partner&apos;s UPI QR on arrival.
          </p>
        </div>
      )}
    </section>
  );
};

export default CheckoutPaymentSection;