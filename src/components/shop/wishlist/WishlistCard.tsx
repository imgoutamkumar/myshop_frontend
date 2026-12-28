import { Link } from "react-router-dom";
import {
  Bell,
  BellRing,
  ShoppingBag,
  TrendingDown,
  X,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import { getDiscountPercent, type WishlistItem } from "@/components/shop/types/wishlist";

interface WishlistCardProps {
  item: WishlistItem;
  isNotifyActive: boolean;
  onRemove: (item: WishlistItem) => void;
  onMoveToBag: (item: WishlistItem) => void;
  onToggleNotify: (item: WishlistItem) => void;
}

const WishlistCard = ({
  item,
  isNotifyActive,
  onRemove,
  onMoveToBag,
  onToggleNotify,
}: WishlistCardProps) => {
  const productHref = item.variantId
    ? `/shop/product/${item.productId}?v=${item.variantId}`
    : `/shop/product/${item.productId}`;

  const discount = getDiscountPercent(item.price, item.originalPrice);
  const isLowStock = item.inStock && item.stockCount > 0 && item.stockCount <= 5;

  return (
    <article className="group flex flex-col rounded-2xl sm:rounded-[1.6rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-2 sm:p-2.5 shadow-[0_8px_22px_rgba(166,64,98,0.11)] hover:shadow-[0_14px_32px_rgba(166,64,98,0.2)] hover:-translate-y-0.5 transition-all duration-300">
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full rounded-xl sm:rounded-[1.2rem] overflow-hidden bg-[#F7DCE6]">
        <Link to={productHref} className="block w-full h-full">
          <img
            src={item.img}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
              !item.inStock ? "grayscale-[35%] opacity-80" : ""
            }`}
          />
        </Link>

        {/* Top-Left Badges */}
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
          {!item.inStock ? (
            <span className="rounded-full bg-[#3E2329]/90 backdrop-blur-sm border border-white/15 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#FFE6EE] shadow-sm">
              Out of Stock
            </span>
          ) : (
            <>
              {discount > 0 && (
                <span className="rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white shadow-sm">
                  -{discount}%
                </span>
              )}
              {item.priceDropAmount && item.priceDropAmount > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600/95 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-white shadow-sm">
                  <TrendingDown className="w-2.5 h-2.5" />
                  ₹{item.priceDropAmount} drop
                </span>
              )}
            </>
          )}
        </div>

        {/* Top-Right Remove Button */}
        <button
          type="button"
          onClick={() => onRemove(item)}
          aria-label={`Remove ${item.name} from wishlist`}
          className="absolute top-2 right-2 size-7 sm:size-8 rounded-full bg-[#FFF6F9]/95 hover:bg-rose-50 border border-[#E5B0C2] text-[#7A4454] hover:text-[#B8305B] flex items-center justify-center shadow-sm active:scale-90 transition-all cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Bottom Status Pill (Low stock or Out-of-stock veil) */}
        {isLowStock && (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-amber-100/95 border border-amber-300 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-amber-900 shadow-xs">
            Only {item.stockCount} left
          </span>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col justify-between px-1 pt-2.5 pb-0.5">
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E385A] truncate">
              {item.brand}
            </span>
            <span className="text-[10px] font-semibold text-[#8C6570] shrink-0">
              {item.color} · {item.selectedSize}
            </span>
          </div>

          <Link
            to={productHref}
            className="mt-0.5 block text-xs sm:text-sm font-bold text-[#3E2329] hover:text-[#B54368] transition-colors line-clamp-1"
          >
            {item.name}
          </Link>

          {/* Price Row */}
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xs sm:text-sm font-extrabold text-[#3E2329]">
              {formatINR(item.price)}
            </span>
            {item.originalPrice > item.price && (
              <span className="text-[10px] sm:text-xs text-[#8C6570] line-through">
                {formatINR(item.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-2.5">
          {item.inStock ? (
            <button
              type="button"
              onClick={() => onMoveToBag(item)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-[11px] sm:text-xs font-bold shadow-[0_6px_16px_rgba(182,66,104,0.3)] active:scale-[0.97] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Move to Bag</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleNotify(item)}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-2.5 rounded-full border text-[11px] sm:text-xs font-bold active:scale-[0.97] transition-all cursor-pointer ${
                isNotifyActive
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-[#FAE8EF] hover:bg-[#F3CAD8] border-[#DF9FB5] text-[#7A354B]"
              }`}
            >
              {isNotifyActive ? (
                <>
                  <BellRing className="w-3.5 h-3.5 shrink-0" />
                  <span>Alert Set ✓</span>
                </>
              ) : (
                <>
                  <Bell className="w-3.5 h-3.5 shrink-0" />
                  <span>Notify Me</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default WishlistCard;