import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { CartItem, CartTotals } from "@/components/shop/types/cart";
import type { CouponRecord } from "@/components/shop/types/reward";

interface CheckoutOrderSummaryProps {
  items: CartItem[];
  totals: CartTotals;
  appliedCoupon: CouponRecord | null;
  expressFee: number;
  codFee: number;
  finalAmountDue: number;
  isPlacing: boolean;
  onPlaceOrder: () => void;
}

const CheckoutOrderSummary = ({
  items,
  totals,
  appliedCoupon,
  expressFee,
  codFee,
  finalAmountDue,
  isPlacing,
  onPlaceOrder,
}: CheckoutOrderSummaryProps) => {
  const [itemsExpanded, setItemsExpanded] = useState(false);

  return (
    <aside
      id="checkout-summary"
      className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.13)] space-y-3.5"
    >
      {/* Collapsible Items Preview */}
      <div className="pb-2.5 border-b border-[#EBC1CF]/80">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setItemsExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-serif font-semibold text-[#3E2329] cursor-pointer"
          >
            <span>
              Order Summary ({totals.inStockQty}{" "}
              {totals.inStockQty === 1 ? "item" : "items"})
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#9E385A] transition-transform ${
                itemsExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

          <Link
            to="/shop/cart"
            className="text-[11px] font-bold text-[#A63A5F] hover:underline"
          >
            Edit Bag
          </Link>
        </div>

        {/* Compact Thumbnail Strip when Collapsed; Full List when Expanded */}
        {!itemsExpanded ? (
          <div className="flex items-center gap-2 mt-2.5 overflow-x-auto no-scrollbar">
            {items.map((item) => (
              <div key={item.id} className="relative shrink-0">
                <img
                  src={item.img}
                  alt={item.name}
                  className="size-12 rounded-xl object-cover border border-[#E6B2C3]"
                />
                <span className="absolute -top-1 -right-1 size-4 rounded-full bg-[#46242E] text-white text-[9px] font-bold flex items-center justify-center">
                  {item.qty}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-2.5 divide-y divide-[#EBC1CF]/70">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0"
              >
                <img
                  src={item.img}
                  alt={item.name}
                  className="size-11 rounded-lg object-cover border border-[#E6B2C3] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#3E2329] truncate">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-[#754E59]">
                    {item.color} · {item.size} · Qty {item.qty}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#3E2329] tabular-nums shrink-0">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Applied Coupon Readout */}
      {appliedCoupon && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50/90 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800">
          <span className="inline-flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            {appliedCoupon.code} applied
          </span>
          <span>
            {totals.couponDiscount > 0
              ? `-${formatINR(totals.couponDiscount)}`
              : "Free Ship"}
          </span>
        </div>
      )}

      {/* Itemized Price Breakdown */}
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
            <dt>Coupon Savings</dt>
            <dd className="font-bold tabular-nums">
              -{formatINR(totals.couponDiscount)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between text-[#5C3942]">
          <dt>Shipping</dt>
          <dd className="font-bold">
            {totals.shippingFee + expressFee === 0 ? (
              <span className="text-emerald-700">FREE</span>
            ) : (
              <span className="tabular-nums">
                {formatINR(totals.shippingFee + expressFee)}
              </span>
            )}
          </dd>
        </div>

        {codFee > 0 && (
          <div className="flex items-center justify-between text-[#5C3942]">
            <dt>COD Handling Fee</dt>
            <dd className="font-semibold tabular-nums">{formatINR(codFee)}</dd>
          </div>
        )}

        {totals.storeCreditUsed > 0 && (
          <div className="flex items-center justify-between text-[#9E385A]">
            <dt>Store Credit Used</dt>
            <dd className="font-bold tabular-nums">
              -{formatINR(totals.storeCreditUsed)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-[#E3B0C1] text-base font-extrabold text-[#3E2329]">
          <dt>Amount Payable</dt>
          <dd className="tabular-nums">{formatINR(finalAmountDue)}</dd>
        </div>
      </dl>

      {totals.totalSavings > 0 && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50/90 border border-emerald-200 px-3 py-2 text-[11px] font-bold text-emerald-800">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Total savings: {formatINR(totals.totalSavings)} ♡</span>
        </div>
      )}

      {/* Desktop Place Order CTA (Mobile uses sticky bottom bar) */}
      <button
        type="button"
        disabled={isPlacing || totals.inStockQty === 0}
        onClick={onPlaceOrder}
        className="hidden lg:inline-flex w-full items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:via-[#AD3D62] hover:to-[#922F50] disabled:opacity-55 text-white text-sm font-bold tracking-wide shadow-[0_10px_24px_rgba(182,66,104,0.42)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
      >
        {isPlacing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Confirming Order...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            {finalAmountDue > 0
              ? `Place Order · ${formatINR(finalAmountDue)}`
              : "Confirm Free Order ✦"}
          </>
        )}
      </button>

      {/* Compact Trust Reassurance */}
      <div className="flex items-center justify-center gap-4 pt-1 text-[10px] font-semibold text-[#754E59]">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#B54368]" />
          Encrypted Pay
        </span>
        <span className="inline-flex items-center gap-1">
          <RotateCcw className="w-3.5 h-3.5 text-[#B54368]" />
          7-Day Returns
        </span>
      </div>
    </aside>
  );
};

export default CheckoutOrderSummary;