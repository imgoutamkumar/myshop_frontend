import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Heart,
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
import {
  INITIAL_STORE_CREDIT,
  MOCK_COUPONS,
  type CouponRecord,
} from "@/components/shop/types/reward";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  MOCK_CART_ITEMS,
  type CartItem,
} from "@/components/shop/types/cart";

interface ToastState {
  message: string;
  undoItem?: CartItem;
}

const Cart = () => {
  const navigate = useNavigate();

  // Later: replace with `const { data, isLoading } = useGetCartQuery()`
  const [items, setItems] = useState<CartItem[]>(MOCK_CART_ITEMS);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [useStoreCredit, setUseStoreCredit] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const totals = useMemo(
    () =>
      calculateCartTotals(
        items,
        appliedCoupon,
        useStoreCredit,
        INITIAL_STORE_CREDIT
      ),
    [items, appliedCoupon, useStoreCredit]
  );

  const hasOutOfStockItems = useMemo(
    () => items.some((i) => i.stock <= 0),
    [items]
  );

  const handleUpdateQty = (id: string, nextQty: number) => {
    // Wire RTK Query: updateCartItemQty({ id, quantity: nextQty })
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: nextQty } : item))
    );
  };

  const handleRemove = (target: CartItem) => {
    // Wire RTK Query: removeCartItem(target.id)
    setItems((prev) => prev.filter((item) => item.id !== target.id));
    setToast({
      message: `Removed "${target.name}"`,
      undoItem: target,
    });
  };

  const handleUndoRemove = () => {
    if (!toast?.undoItem) return;
    const restored = toast.undoItem;
    // Wire RTK Query: addToCart({ product_id: restored.productId, variant_id: restored.variantId, quantity: restored.qty })
    setItems((prev) => [restored, ...prev]);
    setToast(null);
  };

  const handleMoveToWishlist = (target: CartItem) => {
    // Wire RTK Query: moveCartItemToWishlist(target.id)
    setItems((prev) => prev.filter((item) => item.id !== target.id));
    setToast({
      message: `Saved "${target.name}" to Wishlist ♡`,
    });
  };

  const handleClearBag = () => {
    // Wire RTK Query: clearCart()
    setItems([]);
    setAppliedCoupon(null);
    setUseStoreCredit(false);
    setToast({ message: "Shopping bag cleared." });
  };

  const handleApplyCoupon = (
    rawCode: string
  ): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const matched = MOCK_COUPONS.find(
      (c) => c.code.toUpperCase() === code && c.status !== "Used"
    );

    if (!matched) {
      return {
        ok: false,
        message: "Invalid or expired code. Try COZY15 or FIRSTDROP.",
      };
    }

    if (totals.sellingTotal < matched.minOrder) {
      return {
        ok: false,
        message: `Add ${formatINR(
          matched.minOrder - totals.sellingTotal
        )} more to use ${matched.code}.`,
      };
    }

    setAppliedCoupon(matched);
    setToast({ message: `Coupon ${matched.code} applied ♡` });
    return { ok: true, message: "Applied" };
  };

  const handleProceedToCheckout = () => {
    if (totals.inStockQty === 0) return;
    navigate("/shop/checkout", {
      state: {
        couponCode: appliedCoupon?.code ?? null,
        useStoreCredit,
        totals,
      },
    });
  };

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />

      {/* Warm Dusty-Rose Atmospheric Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      {/* Toast with Optional Undo (positioned above mobile sticky dock) */}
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
                  Review your pieces, apply coupons & checkout in seconds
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
                      Yay! You&apos;ve unlocked FREE express delivery ♡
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
                  {formatINR(FREE_SHIPPING_THRESHOLD)}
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

        {/* ==================== EMPTY STATE OR SPLIT BAG LAYOUT ==================== */}
        {items.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[2rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-14 text-center shadow-[0_12px_32px_rgba(166,64,98,0.12)]">
            <div className="mx-auto mb-3.5 size-14 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-[#B54368]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-semibold text-[#3E2329]">
              Your shopping bag is empty
            </h2>
            <p className="text-xs sm:text-sm text-[#754E59] mt-1.5 mb-6 max-w-sm mx-auto">
              Add your favorite boutique pieces to the bag or move items right
              over from your saved wishlist.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs sm:text-sm font-bold shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Boutique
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
            {/* LEFT: Cart Items List */}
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

            {/* RIGHT: Sticky Summary & Coupons */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
              <CartSummaryCard
                totals={totals}
                availableCoupons={MOCK_COUPONS}
                appliedCoupon={appliedCoupon}
                availableCredit={INITIAL_STORE_CREDIT}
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
      {items.length > 0 && (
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