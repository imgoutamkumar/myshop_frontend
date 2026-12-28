import { Link } from "react-router-dom";
import {
  AlertCircle,
  Heart,
  Minus,
  Plus,
  Trash2,
  Truck,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import { getDiscountPercent } from "@/components/shop/types/wishlist";
import type { CartItem } from "@/components/shop/types/cart";

interface CartItemCardProps {
  item: CartItem;
  onUpdateQty: (id: string, nextQty: number) => void;
  onMoveToWishlist: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
}

const CartItemCard = ({
  item,
  onUpdateQty,
  onMoveToWishlist,
  onRemove,
}: CartItemCardProps) => {
  const productHref = item.variantId
    ? `/shop/product/${item.productId}?v=${item.variantId}`
    : `/shop/product/${item.productId}`;

  const isOutOfStock = item.stock <= 0;
  const isLowStock = !isOutOfStock && item.stock <= 5;
  const discount = getDiscountPercent(item.price, item.originalPrice);
  const lineTotal = item.price * item.qty;
  const lineMrp = item.originalPrice * item.qty;

  return (
    <article
      className={`rounded-2xl sm:rounded-[1.6rem] border bg-[#FFF6F9]/95 backdrop-blur-md p-2.5 sm:p-4 shadow-[0_8px_22px_rgba(166,64,98,0.1)] transition-all ${
        isOutOfStock
          ? "border-rose-300 bg-rose-50/45"
          : "border-[#E8B7C7] hover:border-[#D991AA]"
      }`}
    >
      <div className="flex gap-3 sm:gap-4">
        {/* Product Thumbnail */}
        <Link
          to={productHref}
          className="relative shrink-0 w-22 h-28 sm:w-26 sm:h-32 rounded-xl sm:rounded-2xl overflow-hidden border border-[#E6B2C3] bg-[#F7DCE6]"
        >
          <img
            src={item.img}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover transition-transform duration-300 hover:scale-105 ${
              isOutOfStock ? "grayscale opacity-75" : ""
            }`}
          />
          {discount > 0 && !isOutOfStock && (
            <span className="absolute top-1.5 left-1.5 rounded-full bg-[#C8557A] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs">
              -{discount}%
            </span>
          )}
        </Link>

        {/* Item Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E385A]">
                  {item.brand}
                </span>
                <Link
                  to={productHref}
                  className="block text-xs sm:text-sm font-bold text-[#3E2329] hover:text-[#B54368] transition-colors line-clamp-1"
                >
                  {item.name}
                </Link>
              </div>

              <button
                type="button"
                onClick={() => onRemove(item)}
                aria-label={`Remove ${item.name} from bag`}
                className="shrink-0 size-7 rounded-full hover:bg-rose-50 text-[#9B274C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Variant Pills */}
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="px-2 py-0.5 rounded-full bg-[#FAE8EF] border border-[#EBC1CF] text-[10px] font-bold text-[#6E4450]">
                {item.color}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#FAE8EF] border border-[#EBC1CF] text-[10px] font-bold text-[#6E4450]">
                Size: {item.size}
              </span>
              {isLowStock && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-bold text-amber-800">
                  Only {item.stock} left
                </span>
              )}
            </div>

            {/* Out-of-Stock Notice or Delivery ETA */}
            {isOutOfStock ? (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                <AlertCircle className="w-3 h-3 shrink-0" />
                Currently out of stock
              </p>
            ) : (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-[#754E59]">
                <Truck className="w-3 h-3 text-[#B54368] shrink-0" />
                Delivery in {item.deliveryEstimate}
              </p>
            )}
          </div>

          {/* Bottom Row: Price + Qty Stepper */}
          <div className="flex flex-wrap items-end justify-between gap-2 mt-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-extrabold text-[#3E2329] tabular-nums">
                {formatINR(lineTotal)}
              </span>
              {lineMrp > lineTotal && (
                <span className="text-[11px] text-[#8C6570] line-through tabular-nums">
                  {formatINR(lineMrp)}
                </span>
              )}
            </div>

            {!isOutOfStock && (
              <div className="inline-flex items-center rounded-full bg-white border border-[#DF9FB5] p-0.5 shadow-xs">
                <button
                  type="button"
                  onClick={() =>
                    item.qty <= 1
                      ? onRemove(item)
                      : onUpdateQty(item.id, item.qty - 1)
                  }
                  aria-label="Decrease quantity"
                  className="size-7 rounded-full flex items-center justify-center text-[#4A2B33] hover:bg-[#FAE8EF] transition-colors cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-7 text-center text-xs font-extrabold text-[#3E2329] tabular-nums">
                  {item.qty}
                </span>
                <button
                  type="button"
                  disabled={item.qty >= item.stock}
                  onClick={() =>
                    onUpdateQty(item.id, Math.min(item.stock, item.qty + 1))
                  }
                  aria-label="Increase quantity"
                  className="size-7 rounded-full flex items-center justify-center text-[#4A2B33] hover:bg-[#FAE8EF] disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subtle Footer Action Row */}
      <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-dashed border-[#E5B3C3]">
        <button
          type="button"
          onClick={() => onMoveToWishlist(item)}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9E385A] hover:text-[#6E223D] transition-colors cursor-pointer"
        >
          <Heart className="w-3 h-3" />
          Move to Wishlist
        </button>

        <span className="text-[10px] font-semibold text-[#8C6570]">
          SKU: {item.sku}
        </span>
      </div>
    </article>
  );
};

export default CartItemCard;