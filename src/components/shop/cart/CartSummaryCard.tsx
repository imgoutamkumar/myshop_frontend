import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Ticket,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { CouponRecord } from "@/components/shop/types/reward";
import {
  calculateCouponDiscount,
  STANDARD_SHIPPING_FEE,
  type CartTotals,
} from "@/components/shop/types/cart";

interface CartSummaryCardProps {
  totals: CartTotals;
  availableCoupons: CouponRecord[];
  appliedCoupon: CouponRecord | null;
  availableCredit: number;
  useStoreCredit: boolean;
  hasOutOfStockItems: boolean;
  onApplyCoupon: (
    code: string
  ) =>
    | { ok: boolean; message: string }
    | Promise<{ ok: boolean; message: string }>;
  onRemoveCoupon: () => void;
  onToggleStoreCredit: () => void;
  onCheckout: () => void;
}

const CartSummaryCard = ({
  totals,
  availableCoupons,
  appliedCoupon,
  availableCredit,
  useStoreCredit,
  hasOutOfStockItems,
  onApplyCoupon,
  onRemoveCoupon,
  onToggleStoreCredit,
  onCheckout,
}: CartSummaryCardProps) => {
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

  const activeCoupons = availableCoupons.filter((c) => c.status !== "Used");

  const couponStatus = calculateCouponDiscount(
    appliedCoupon,
    totals.sellingTotal,
    totals.sellingTotal >= 1499 ? 0 : STANDARD_SHIPPING_FEE
  );

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const cleaned = couponInput.trim();
    if (!cleaned) return;

    const result = await onApplyCoupon(cleaned);
    if (result.ok) {
      setCouponInput("");
    } else {
      setCouponError(result.message);
    }
  };

  return (
    <aside className="space-y-2.5 sm:space-y-4">
      {/* ==================== 1. COUPONS & STORE CREDIT ==================== */}
      <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#6E4450]">
            <Ticket className="w-3.5 h-3.5 text-[#B54368]" />
            Apply Coupon
          </h2>
          <Link
            to="/shop/rewards"
            className="text-[11px] font-bold text-[#A63A5F] hover:underline"
          >
            View all offers
          </Link>
        </div>

        {/* Applied Coupon Pill or Manual Input */}
        {appliedCoupon ? (
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${couponStatus.eligible
              ? "bg-emerald-50/90 border-emerald-300 text-emerald-900"
              : "bg-amber-50/90 border-amber-300 text-amber-900"
              }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold tracking-wide truncate">
                  {appliedCoupon.code}
                </p>
                <p className="text-[10px] font-semibold truncate">
                  {couponStatus.eligible
                    ? couponStatus.waivesShipping
                      ? "Free shipping unlocked"
                      : `Saving ${formatINR(couponStatus.discount)}`
                    : `Add ${formatINR(
                      appliedCoupon.minOrder - totals.sellingTotal
                    )} more to activate`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRemoveCoupon}
              aria-label="Remove coupon"
              className="size-6 rounded-full bg-white/80 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCouponSubmit} className="space-y-1.5">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value);
                  if (couponError) setCouponError(null);
                }}
                placeholder="Enter promo code (e.g. COZY15)"
                aria-label="Coupon code"
                className="flex-1 min-w-0 h-9 sm:h-10 rounded-full border border-[#E2ADC0] bg-white px-3.5 text-xs font-bold uppercase tracking-wider text-[#3E2329] placeholder:text-[#A47D88] placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[#C8557A]/30"
              />
              <button
                type="submit"
                className="shrink-0 px-4 h-9 sm:h-10 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-xs font-bold transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponError && (
              <p className="text-[11px] font-semibold text-[#B8305B] pl-2">
                {couponError}
              </p>
            )}
          </form>
        )}

        {/* Quick-Tap Available Coupons */}
        {!appliedCoupon && activeCoupons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {activeCoupons.map((c) => {
              const meetsMin = totals.sellingTotal >= c.minOrder;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={async () => {
                    setCouponError(null);
                    const res = await onApplyCoupon(c.code); // <-- add await
                    if (!res.ok) setCouponError(res.message);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed text-[10px] font-bold transition-colors cursor-pointer ${meetsMin
                    ? "border-[#C8557A] bg-[#FAE8EF] text-[#8C3554] hover:bg-[#F3CAD8]"
                    : "border-[#DFB8C6] bg-white/80 text-[#9E7581]"
                    }`}
                >
                  <span>{c.code}</span>
                  <span className="opacity-75">· {c.badge}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Store Credit Toggle */}
        {availableCredit > 0 && (
          <div className="flex items-center justify-between gap-2.5 pt-2.5 border-t border-dashed border-[#E5B3C3]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="size-8 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
                <Wallet className="w-3.5 h-3.5 text-[#B54368]" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#3E2329]">
                  Use Store Credit
                </p>
                <p className="text-[10px] font-semibold text-[#754E59]">
                  Available: {formatINR(availableCredit)}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={useStoreCredit}
              aria-label="Use PikaPika Store Credit"
              onClick={onToggleStoreCredit}
              className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer ${useStoreCredit ? "bg-[#C8557A]" : "bg-[#E2C2CD]"
                }`}
            >
              <span
                className={`block size-5 rounded-full bg-white shadow-sm transform transition-transform ${useStoreCredit ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
              />
            </button>
          </div>
        )}
      </section>

      {/* ==================== 2. PRICE BREAKDOWN ==================== */}
      <section
        id="price-details"
        className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.12)] space-y-3"
      >
        <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329] pb-2 border-b border-[#EBC1CF]/80">
          Price Details ({totals.inStockQty}{" "}
          {totals.inStockQty === 1 ? "item" : "items"})
        </h2>

        <dl className="space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between text-[#5C3942]">
            <dt>Total MRP</dt>
            <dd className="font-semibold tabular-nums">
              {formatINR(totals.mrpTotal)}
            </dd>
          </div>

          {totals.productDiscount > 0 && (
            <div className="flex items-center justify-between text-emerald-700">
              <dt>Bag Discount</dt>
              <dd className="font-bold tabular-nums">
                -{formatINR(totals.productDiscount)}
              </dd>
            </div>
          )}

          {totals.couponDiscount > 0 && (
            <div className="flex items-center justify-between text-emerald-700">
              <dt>Coupon ({appliedCoupon?.code})</dt>
              <dd className="font-bold tabular-nums">
                -{formatINR(totals.couponDiscount)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between text-[#5C3942]">
            <dt>Delivery Charges</dt>
            <dd className="font-bold">
              {totals.shippingFee === 0 ? (
                <span className="text-emerald-700">FREE</span>
              ) : (
                <span className="tabular-nums">
                  {formatINR(totals.shippingFee)}
                </span>
              )}
            </dd>
          </div>

          {totals.storeCreditUsed > 0 && (
            <div className="flex items-center justify-between text-[#9E385A]">
              <dt>Store Credit Applied</dt>
              <dd className="font-bold tabular-nums">
                -{formatINR(totals.storeCreditUsed)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-[#E3B0C1] text-base font-extrabold text-[#3E2329]">
            <dt>Total Payable</dt>
            <dd className="tabular-nums">{formatINR(totals.finalPayable)}</dd>
          </div>
        </dl>

        {/* Total Savings Highlight Pill */}
        {totals.totalSavings > 0 && (
          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50/90 border border-emerald-200 px-3 py-2 text-[11px] sm:text-xs font-bold text-emerald-800">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              You&apos;re saving {formatINR(totals.totalSavings)} on this order
              ♡
            </span>
          </div>
        )}

        {/* Desktop Checkout CTA (mobile uses the fixed bottom dock) */}
        <button
          type="button"
          disabled={totals.inStockQty === 0}
          onClick={onCheckout}
          className="hidden lg:inline-flex group w-full items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:via-[#AD3D62] hover:to-[#922F50] disabled:opacity-50 text-white text-sm font-bold tracking-wide shadow-[0_10px_24px_rgba(182,66,104,0.4)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
        >
          <span>Proceed to Checkout</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>

        {hasOutOfStockItems && (
          <p className="text-[11px] font-semibold text-amber-800 text-center">
            Out-of-stock items are excluded from your total.
          </p>
        )}

        {/* Compact Trust Strip */}
        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#EBC1CF]/75 text-center">
          <div className="rounded-xl bg-[#FAE8EF]/65 py-2 px-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
            <span className="block text-[10px] font-bold text-[#3E2329]">
              Safe UPI/COD
            </span>
          </div>
          <div className="rounded-xl bg-[#FAE8EF]/65 py-2 px-1">
            <RotateCcw className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
            <span className="block text-[10px] font-bold text-[#3E2329]">
              7-Day Return
            </span>
          </div>
          <div className="rounded-xl bg-[#FAE8EF]/65 py-2 px-1">
            <Truck className="w-3.5 h-3.5 text-[#B54368] mx-auto mb-0.5" />
            <span className="block text-[10px] font-bold text-[#3E2329]">
              Fast Hub Ship
            </span>
          </div>
        </div>
      </section>
    </aside>
  );
};

export default CartSummaryCard;