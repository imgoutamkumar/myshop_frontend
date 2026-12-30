import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Heart,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import CartItemCard from "@/components/shop/cart/CartItemCard";
import CartSummaryCard from "@/components/shop/cart/CartSummaryCard";
import { formatINR } from "@/components/shop/types/order";
import type { CouponRecord } from "@/components/shop/types/reward";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  type CartItem,
} from "@/components/shop/types/cart";

import {
  useAddCartItemMutation,
  useClearCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemQtyMutation,
  useValidateCouponMutation,
  type BackendCartItem,
} from "@/redux/services/cartApi";
import { useToggleWishlistMutation } from "@/redux/services/wishlistApi";
import { useGetActiveCouponsQuery } from "@/redux/services/ordersApi";

interface ToastState {
  message: string;
  undoItem?: CartItem;
}

function mapBackendCartItem(ci: BackendCartItem): CartItem {
  return {
    id: ci.variant_id,
    productId: ci.product_id,
    variantId: ci.variant_id,
    sku: ci.sku,
    name: ci.product_name,
    brand: ci.brand_name || "PikaPika Crochet",
    img: ci.image_url,
    color: ci.attributes?.Color || ci.attributes?.color || "Classic",
    size: ci.attributes?.Size || ci.attributes?.size || "Standard",
    price: ci.final_price,
    originalPrice: ci.price,
    qty: ci.quantity,
    stock: ci.available_stock,
    deliveryEstimate: "3–5 days",
  };
}

// Handles Go's default PascalCase JSON keys as well as snake_case
// eslint-disable-next-line @typescript-eslint/no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBackendCoupon(raw: any): CouponRecord {
  const typeRaw = String(raw.DiscountType ?? raw.discount_type ?? "flat").toLowerCase();
  const isPercent = typeRaw === "percent";
  const value = isPercent
    ? Number(raw.DiscountPercent ?? raw.discount_percent ?? 0)
    : Math.round(Number(raw.DiscountAmount ?? raw.discount_amount ?? 0) / 100);
  const minOrder = Math.round(
    Number(raw.MinOrderValue ?? raw.min_order_value ?? 0) / 100
  );
  const maxDiscRaw = raw.MaxDiscount ?? raw.max_discount;
  const maxDiscount =
    maxDiscRaw != null ? Math.round(Number(maxDiscRaw) / 100) : undefined;
  const code = String(raw.Code ?? raw.code ?? "");
  const exp = raw.ExpiresAt ?? raw.expires_at;

  return {
    id: String(raw.ID ?? raw.id ?? code),
    code,
    badge: isPercent ? `${value}% OFF` : `₹${value} OFF`,
    title: isPercent
      ? `${value}% OFF${maxDiscount ? ` (up to ₹${maxDiscount})` : ""}`
      : `Flat ₹${value} OFF`,
    description:
      minOrder > 0 ? `Valid on orders above ₹${minOrder}` : "Valid on all crochet pieces",
    minOrder,
    maxDiscount,
    expiresAt: exp
      ? new Date(exp).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Limited time",
    status: "Available",
  };
}

function getApiError(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const Cart = () => {
  const navigate = useNavigate();

  const {
    data: cartData,
    isLoading,
    isError,
    refetch,
  } = useGetCartQuery();
  const { data: rawCoupons = [] } = useGetActiveCouponsQuery();

  const [addCartItem] = useAddCartItemMutation();
  const [updateCartItemQty] = useUpdateCartItemQtyMutation();
  const [removeCartItem] = useRemoveCartItemMutation();
  const [clearCart] = useClearCartMutation();
  const [validateCoupon] = useValidateCouponMutation();
  const [toggleWishlist] = useToggleWishlistMutation();

  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [useStoreCredit, setUseStoreCredit] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const items = useMemo(
    () => (cartData?.items ?? []).map(mapBackendCartItem),
    [cartData?.items]
  );

  const availableCoupons = useMemo(
    () => rawCoupons.map(mapBackendCoupon),
    [rawCoupons]
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Clear applied coupon automatically if cart drops below minimum value
  useEffect(() => {
    if (
      appliedCoupon &&
      (cartData?.summary?.selling_total ?? 0) < appliedCoupon.minOrder
    ) {
      setAppliedCoupon(null);
    }
  }, [appliedCoupon, cartData?.summary?.selling_total]);

  const totals = useMemo(
    () => calculateCartTotals(items, appliedCoupon, useStoreCredit, 0),
    [items, appliedCoupon, useStoreCredit]
  );

  const hasOutOfStockItems = useMemo(
    () => items.some((i) => i.stock <= 0),
    [items]
  );

  const handleUpdateQty = async (variantId: string, nextQty: number) => {
    try {
      await updateCartItemQty({ variantId, quantity: nextQty }).unwrap();
    } catch (err) {
      setToast({
        message: getApiError(err, "Could not update quantity (stock limit reached)."),
      });
    }
  };

  const handleRemove = async (target: CartItem) => {
    try {
      await removeCartItem(target.id).unwrap();
      setToast({
        message: `Removed "${target.name}"`,
        undoItem: target,
      });
    } catch (err) {
      setToast({
        message: getApiError(err, "Could not remove item right now."),
      });
    }
  };

  const handleUndoRemove = async () => {
    if (!toast?.undoItem) return;
    const restored = toast.undoItem;
    setToast(null);
    try {
      await addCartItem({
        variant_id: restored.id,
        quantity: restored.qty,
      }).unwrap();
    } catch (err) {
      setToast({
        message: getApiError(err, "Item could not be restored (may be out of stock)."),
      });
    }
  };

  const handleMoveToWishlist = async (target: CartItem) => {
    try {
      await toggleWishlist(target.id).unwrap();
      await removeCartItem(target.id).unwrap();
      setToast({
        message: `Saved "${target.name}" to Wishlist ♡`,
      });
    } catch (err) {
      setToast({
        message: getApiError(err, "Could not move item to wishlist."),
      });
    }
  };

  const handleClearBag = async () => {
    try {
      await clearCart().unwrap();
      setAppliedCoupon(null);
      setUseStoreCredit(false);
      setToast({ message: "Shopping bag cleared." });
    } catch (err) {
      setToast({
        message: getApiError(err, "Could not clear shopping bag."),
      });
    }
  };

  // Verified server-side via POST /cart/validate-coupon
  const handleApplyCoupon = async (
    rawCode: string
  ): Promise<{ ok: boolean; message: string }> => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: "Enter a coupon code." };

    try {
      const res = await validateCoupon({
        code,
        order_total: cartData?.summary?.selling_total ?? totals.sellingTotal,
      }).unwrap();

      const matched = availableCoupons.find(
        (c) => c.code.toUpperCase() === res.code.toUpperCase()
      );

      setAppliedCoupon(
  matched ?? {
    id: res.code,
    code: res.code,
    badge: `₹${Math.round(res.discount_applied)} OFF`,
    title: `Saved ${formatINR(res.discount_applied)}`,
    description: "Verified coupon",
    minOrder: 0,
    expiresAt: "Applied",
    status: "Available",
  }
);

      setToast({
        message: `Coupon ${res.code} applied (-${formatINR(res.discount_applied)}) ♡`,
      });
      return { ok: true, message: "Applied" };
    } catch (err) {
      return {
        ok: false,
        message: getApiError(err, "Invalid or expired coupon code."),
      };
    }
  };

  const handleProceedToCheckout = () => {
    if (totals.inStockQty === 0) return;
    // Only pass intent (couponCode); server recomputes authoritative totals in Paise
    navigate("/shop/checkout", {
      state: {
        couponCode: appliedCoupon?.code ?? null,
        useStoreCredit,
      },
    });
  };

  const freeShipThreshold =
    cartData?.summary?.free_ship_above || FREE_SHIPPING_THRESHOLD;

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {/* Toast with Optional Undo */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 rounded-full border border-[#E5AEC0] bg-[#46242E] pl-4 pr-3 py-2 text-xs font-semibold text-[#FFF5F8] shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-[92vw]"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9EB8] shrink-0" />
          <span className="truncate">{toast.message}</span>
          {toast.undoItem && (
            <button
              type="button"
              onClick={handleUndoRemove}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C8557A] hover:bg-[#DF6A8F] text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Undo
            </button>
          )}
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-28 lg:pb-20 space-y-2.5 sm:space-y-5">
        {/* ==================== COMPACT STICKY HEADER ==================== */}
        <header className="sticky top-2 z-30 rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.13)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="size-8 sm:size-9 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] shrink-0 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                    Shopping Bag
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#F8D7E3] text-[10px] sm:text-xs font-bold text-[#9E385A]">
                    {totals.inStockQty}
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-[#754E59]">
                  Review your handmade crochet pieces &amp; checkout securely
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link
                to="/shop/wishlist"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 rounded-full bg-[#FAE8EF] hover:bg-[#F5D3DF] border border-[#E5B2C3] text-[11px] sm:text-xs font-bold text-[#9E385A]"
              >
                <Heart className="w-3 h-3" />
                <span>Wishlist</span>
              </Link>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearBag}
                  aria-label="Clear shopping bag"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white hover:bg-rose-50 border border-[#E2ADC0] text-[11px] sm:text-xs font-bold text-[#9B274C] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Free Express Shipping Progress Bar */}
          {items.length > 0 && (
            <div className="mt-2.5 pt-2.5 border-t border-[#E8B8C8]/75 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#3E2329]">
                  <Truck className="w-3.5 h-3.5 text-[#B54368] shrink-0" />
                  {totals.freeShippingRemaining === 0 ? (
                    <span className="text-emerald-700">
                      Yay! You&apos;ve unlocked FREE delivery ♡
                    </span>
                  ) : (
                    <span>
                      Add{" "}
                      <span className="text-[#A63A5F]">
                        {formatINR(totals.freeShippingRemaining)}
                      </span>{" "}
                      more for FREE delivery
                    </span>
                  )}
                </span>
                <span className="text-[10px] text-[#8C5B6A] tabular-nums shrink-0">
                  {formatINR(totals.sellingTotal)} /{" "}
                  {formatINR(freeShipThreshold)}
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#F1C9D8] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    totals.freeShippingRemaining === 0
                      ? "bg-emerald-500"
                      : "bg-gradient-to-r from-[#CF5A7F] to-[#A63A5D]"
                  }`}
                  style={{ width: `${totals.freeShippingProgress}%` }}
                />
              </div>
            </div>
          )}
        </header>

        {/* ==================== LOADING / ERROR / EMPTY / SPLIT BAG ==================== */}
        {isLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Loading your shopping bag...
            </p>
          </section>
        ) : isError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2.5">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Could not load your shopping bag.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </section>
        ) : items.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[2rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-14 text-center shadow-[0_12px_32px_rgba(166,64,98,0.12)]">
            <div className="mx-auto mb-3.5 size-14 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-[#B54368]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-semibold text-[#3E2329]">
              Your shopping bag is empty
            </h2>
            <p className="text-xs sm:text-sm text-[#754E59] mt-1.5 mb-6 max-w-sm mx-auto">
              Explore our handmade crochet collection or move saved favorites
              straight from your wishlist.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link
                to="/shop/products"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs sm:text-sm font-bold shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Crochet Shop
              </Link>
              <Link
                to="/shop/wishlist"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] text-[#4A2B33] text-xs sm:text-sm font-bold"
              >
                <Heart className="w-3.5 h-3.5 text-[#A63A5F]" />
                View Wishlist
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 lg:gap-6 items-start">
            <main className="lg:col-span-7 xl:col-span-8 space-y-2.5 sm:space-y-3.5">
              {items.map((item) => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  onUpdateQty={handleUpdateQty}
                  onMoveToWishlist={handleMoveToWishlist}
                  onRemove={handleRemove}
                />
              ))}
            </main>

            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
              <CartSummaryCard
                totals={totals}
                availableCoupons={availableCoupons}
                appliedCoupon={appliedCoupon}
                availableCredit={0}
                useStoreCredit={useStoreCredit}
                hasOutOfStockItems={hasOutOfStockItems}
                onApplyCoupon={handleApplyCoupon}
                onRemoveCoupon={() => {
                  setAppliedCoupon(null);
                  setToast({ message: "Coupon removed." });
                }}
                onToggleStoreCredit={() => setUseStoreCredit((prev) => !prev)}
                onCheckout={handleProceedToCheckout}
              />
            </div>
          </div>
        )}
      </div>

      {/* ==================== STICKY MOBILE / TABLET CHECKOUT BAR ==================== */}
      {!isLoading && items.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md px-3.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(148,52,85,0.16)]">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
            <a href="#price-details" className="min-w-0">
              <span className="block text-base sm:text-lg font-extrabold text-[#3E2329] leading-tight tabular-nums">
                {formatINR(totals.finalPayable)}
              </span>
              <span className="block text-[10px] font-bold text-[#9E385A] underline underline-offset-2">
                View price details
              </span>
            </a>

            <button
              type="button"
              disabled={totals.inStockQty === 0}
              onClick={handleProceedToCheckout}
              className="flex-1 max-w-[240px] inline-flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(182,66,104,0.38)] active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;