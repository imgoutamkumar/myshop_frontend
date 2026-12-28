import { Check, Clock, Copy, Ticket } from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { CouponRecord } from "@/components/shop/types/reward";

interface CouponCardProps {
  coupon: CouponRecord;
  isCopied: boolean;
  onCopy: (code: string) => void;
}

const CouponCard = ({ coupon, isCopied, onCopy }: CouponCardProps) => {
  const isUsed = coupon.status === "Used";
  const isExpiring = coupon.status === "Expiring Soon";

  return (
    <article
      className={`relative rounded-2xl sm:rounded-[1.6rem] border-2 border-dashed p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all ${
        isUsed
          ? "border-[#DFC2CD] bg-[#FAF0F4]/70 opacity-70"
          : "border-[#DF9FB5] bg-[#FFF6F9]/95 shadow-[0_8px_22px_rgba(166,64,98,0.1)] hover:border-[#C8557A]"
      }`}
    >
      <div className="space-y-1.5">
        {/* Top Badge Row */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
              isUsed
                ? "bg-[#E2C2CD] text-[#6E4450]"
                : "bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white shadow-xs"
            }`}
          >
            <Ticket className="w-2.5 h-2.5" />
            {coupon.badge}
          </span>

          {isExpiring && (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[9px] font-bold text-amber-800">
              <Clock className="w-2.5 h-2.5" />
              Ends soon
            </span>
          )}
          {isUsed && (
            <span className="px-2 py-0.5 rounded-full bg-white border border-[#DFC2CD] text-[9px] font-bold text-[#8C6570]">
              Redeemed
            </span>
          )}
        </div>

        {/* Code & Description */}
        <div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-widest text-[#3E2329]">
            {coupon.code}
          </h3>
          <p className="text-xs font-bold text-[#6E4450]">{coupon.title}</p>
          <p className="text-[11px] sm:text-xs text-[#754E59] mt-0.5 leading-snug">
            {coupon.description}
          </p>
        </div>
      </div>

      {/* Footer Meta + Copy CTA */}
      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-dashed border-[#E5B3C3]">
        <div className="text-[10px] font-semibold text-[#8C5B6A] leading-tight">
          <span className="block">Min. order {formatINR(coupon.minOrder)}</span>
          <span className="block text-[#9E385A]">{coupon.expiresAt}</span>
        </div>

        <button
          type="button"
          disabled={isUsed}
          onClick={() => onCopy(coupon.code)}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer disabled:cursor-not-allowed ${
            isUsed
              ? "bg-[#EFE0E6] text-[#9E7581]"
              : isCopied
              ? "bg-emerald-600 text-white shadow-xs"
              : "bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] shadow-xs active:scale-95"
          }`}
        >
          {isCopied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-[#FF9EB8]" />
              {isUsed ? "Used" : "Copy"}
            </>
          )}
        </button>
      </div>
    </article>
  );
};

export default CouponCard;