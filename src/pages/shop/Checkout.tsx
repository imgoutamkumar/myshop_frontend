import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Loader2,
  Lock,
  ShoppingBag,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import AddressFormSheet from "@/components/shop/addresses/AddressFormSheet";
import CheckoutAddressSection from "@/components/shop/checkout/CheckoutAddressSection";
import CheckoutPaymentSection from "@/components/shop/checkout/CheckoutPaymentSection";
import CheckoutOrderSummary from "@/components/shop/checkout/CheckoutOrderSummary";
import OrderSuccessView from "@/components/shop/checkout/OrderSuccessView";
import {
  MOCK_ADDRESSES,
  type AddressFormValues,
  type AddressRecord,
} from "@/components/shop/types/address";
import {
  calculateCartTotals,
  MOCK_CART_ITEMS,
} from "@/components/shop/types/cart";
import {
  COD_HANDLING_FEE,
  COD_MAX_ORDER_VALUE,
  EXPRESS_DELIVERY_FEE,
  isValidCardExpiry,
  isValidUpiId,
  type CardPaymentState,
  type DeliverySpeed,
  type PaymentMethod,
  type PlacedOrderSummary,
  type UpiPaymentState,
} from "@/components/shop/types/checkout";
import { formatINR } from "@/components/shop/types/order";
import { INITIAL_STORE_CREDIT, MOCK_COUPONS } from "@/components/shop/types/reward";

interface CheckoutRouteState {
  couponCode?: string | null;
  useStoreCredit?: boolean;
}

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as CheckoutRouteState | null) ?? null;

  // Later: hydrate from RTK Query (`useGetCartQuery`, `useGetAddressesQuery`)
  const items = useMemo(
    () => MOCK_CART_ITEMS.filter((i) => i.stock > 0),
    []
  );

  const [addresses, setAddresses] = useState<AddressRecord[]>(MOCK_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    () =>
      MOCK_ADDRESSES.find((a) => a.isDefault)?.id ??
      MOCK_ADDRESSES[0]?.id ??
      null
  );
  const [addressSheetOpen, setAddressSheetOpen] = useState(false);

  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upi, setUpi] = useState<UpiPaymentState>({ app: "gpay", vpa: "" });
  const [card, setCard] = useState<CardPaymentState>({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });

  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderSummary | null>(
    null
  );

  const appliedCoupon = useMemo(() => {
    if (!routeState?.couponCode) return null;
    return (
      MOCK_COUPONS.find(
        (c) =>
          c.code.toUpperCase() === routeState.couponCode?.toUpperCase() &&
          c.status !== "Used"
      ) ?? null
    );
  }, [routeState?.couponCode]);

  const useStoreCredit = Boolean(routeState?.useStoreCredit);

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

  const expressFee = deliverySpeed === "express" ? EXPRESS_DELIVERY_FEE : 0;
  const preCodDue = totals.finalPayable + expressFee;
  const codFee =
    preCodDue > 0 && paymentMethod === "cod" ? COD_HANDLING_FEE : 0;
  const finalAmountDue = preCodDue + codFee;

  // Auto-switch off COD if order exceeds ₹5,000 cap
  useEffect(() => {
    if (paymentMethod === "cod" && totals.sellingTotal > COD_MAX_ORDER_VALUE) {
      setPaymentMethod("upi");
    }
  }, [paymentMethod, totals.sellingTotal]);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? null;

  const handleSaveNewAddress = (values: AddressFormValues) => {
    // Wire RTK Query: createAddress(values)
    const createdId = `addr-${Date.now()}`;
    setAddresses((prev) => {
      const shouldBeDefault = values.isDefault || prev.length === 0;
      const cleared = shouldBeDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [
        { ...values, id: createdId, isDefault: shouldBeDefault },
        ...cleared,
      ];
    });
    setSelectedAddressId(createdId);
    setAddressSheetOpen(false);
  };

  const validateBeforeOrder = (): boolean => {
    setPaymentError(null);

    if (!selectedAddress) {
      setPaymentError("Please select or add a delivery address to continue.");
      return false;
    }

    if (finalAmountDue <= 0) return true;

    if (paymentMethod === "upi") {
      if (!isValidUpiId(upi.vpa)) {
        setPaymentError("Enter a valid UPI ID (e.g. yourname@okaxis).");
        return false;
      }
    }

    if (paymentMethod === "card") {
      const digits = card.number.replace(/\D/g, "");
      if (digits.length < 15) {
        setPaymentError("Enter a valid 16-digit debit or credit card number.");
        return false;
      }
      if (card.name.trim().length < 2) {
        setPaymentError("Enter the cardholder name as printed on the card.");
        return false;
      }
      if (!isValidCardExpiry(card.expiry)) {
        setPaymentError("Enter a valid future card expiry (MM/YY).");
        return false;
      }
      if (card.cvv.length < 3) {
        setPaymentError("Enter a valid 3 or 4 digit CVV.");
        return false;
      }
    }

    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateBeforeOrder() || !selectedAddress) return;

    setIsPlacing(true);
    try {
      // Wire RTK Query:
      // const res = await createOrderMutation({
      //   address_id: selectedAddress.id,
      //   delivery_speed: deliverySpeed,
      //   payment_method: finalAmountDue === 0 ? "store_credit" : paymentMethod,
      //   coupon_code: appliedCoupon?.code,
      //   use_store_credit: useStoreCredit,
      // }).unwrap();
      await new Promise((resolve) => setTimeout(resolve, 750));

      const paymentLabel =
        finalAmountDue === 0
          ? "Store Credit"
          : paymentMethod === "upi"
          ? `UPI (${upi.vpa})`
          : paymentMethod === "card"
          ? `Card •••• ${card.number.replace(/\D/g, "").slice(-4)}`
          : "Cash on Delivery";

      setPlacedOrder({
        orderId: `ORD-${Math.floor(9860 + Math.random() * 130)}`,
        placedAt: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        etaText:
          deliverySpeed === "express"
            ? "Arriving tomorrow by 8 PM"
            : "Arriving in 2–4 business days",
        paymentLabel,
        totalPaid: finalAmountDue,
        address: selectedAddress,
        items,
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AbstractCuteBackground />

      {/* Warm Dusty-Rose Atmospheric Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-28 lg:pb-20 space-y-2.5 sm:space-y-5">
        {/* ==================== COMPACT STICKY CHECKOUT HEADER ==================== */}
        {!placedOrder && (
          <header className="sticky top-2 z-30 rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3 sm:p-5 shadow-[0_10px_28px_rgba(166,64,98,0.13)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate("/shop/cart")}
                  aria-label="Back to Shopping Bag"
                  className="size-8 sm:size-9 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] flex items-center justify-center text-[#5C3640] shrink-0 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-2xl font-serif font-semibold text-[#3E2329] truncate">
                    Secure Checkout
                  </h1>
                  <p className="hidden sm:block text-xs text-[#754E59]">
                    Confirm delivery address & payment to place your order
                  </p>
                </div>
              </div>

              {/* Compact 3-Step Indicator */}
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold shrink-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <Check className="w-3 h-3" />
                  Bag
                </span>
                <span className="text-[#C78EA1]">›</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#46242E] text-[#FFF5F8]">
                  Pay
                </span>
                <span className="hidden sm:inline text-[#C78EA1]">›</span>
                <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-[#F8DCE6] text-[#8C6570]">
                  Done
                </span>
              </div>
            </div>
          </header>
        )}

        {/* ==================== BODY: SUCCESS / EMPTY / CHECKOUT GRID ==================== */}
        {placedOrder ? (
          <div className="pt-2 sm:pt-4">
            <OrderSuccessView order={placedOrder} />
          </div>
        ) : items.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[2rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-12 text-center shadow-sm space-y-3">
            <ShoppingBag className="w-8 h-8 text-[#C8557A] mx-auto" />
            <h2 className="text-lg font-serif font-semibold text-[#3E2329]">
              Nothing to check out yet
            </h2>
            <Link
              to="/shop"
              className="inline-flex px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm"
            >
              Explore Boutique
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 lg:gap-6 items-start">
            {/* LEFT: Address + Payment Sections */}
            <main className="lg:col-span-7 xl:col-span-8 space-y-2.5 sm:space-y-4">
              <CheckoutAddressSection
                addresses={addresses}
                selectedAddressId={selectedAddressId}
                deliverySpeed={deliverySpeed}
                freeStandardShipping={totals.shippingFee === 0}
                onSelectAddress={setSelectedAddressId}
                onAddNewAddress={() => setAddressSheetOpen(true)}
                onSelectSpeed={setDeliverySpeed}
              />

              <CheckoutPaymentSection
                paymentMethod={paymentMethod}
                payableAmount={finalAmountDue}
                orderValueBeforeCredit={totals.sellingTotal}
                upi={upi}
                card={card}
                paymentError={paymentError}
                onChangeMethod={(m) => {
                  setPaymentMethod(m);
                  setPaymentError(null);
                }}
                onChangeUpi={(next) => {
                  setUpi(next);
                  if (paymentError) setPaymentError(null);
                }}
                onChangeCard={(next) => {
                  setCard(next);
                  if (paymentError) setPaymentError(null);
                }}
              />
            </main>

            {/* RIGHT: Sticky Order Summary */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
              <CheckoutOrderSummary
                items={items}
                totals={totals}
                appliedCoupon={appliedCoupon}
                expressFee={expressFee}
                codFee={codFee}
                finalAmountDue={finalAmountDue}
                isPlacing={isPlacing}
                onPlaceOrder={handlePlaceOrder}
              />
            </div>
          </div>
        )}
      </div>

      {/* ==================== STICKY MOBILE / TABLET PAY DOCK ==================== */}
      {!placedOrder && items.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E6B2C3] bg-[#FFF6F9]/95 backdrop-blur-md px-3.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(148,52,85,0.16)]">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
            <a href="#checkout-summary" className="min-w-0">
              <span className="block text-base sm:text-lg font-extrabold text-[#3E2329] leading-tight tabular-nums">
                {formatINR(finalAmountDue)}
              </span>
              <span className="block text-[10px] font-bold text-[#9E385A] underline underline-offset-2">
                View summary
              </span>
            </a>

            <button
              type="button"
              disabled={isPlacing}
              onClick={handlePlaceOrder}
              className="flex-1 max-w-[240px] inline-flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] disabled:opacity-55 text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(182,66,104,0.38)] active:scale-[0.98] transition-all cursor-pointer"
            >
              {isPlacing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Placing...
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Place Order</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Reuses your existing AddressFormSheet */}
      <AddressFormSheet
        open={addressSheetOpen}
        editingAddress={null}
        forceDefault={addresses.length === 0}
        onClose={() => setAddressSheetOpen(false)}
        onSave={handleSaveNewAddress}
      />
    </div>
  );
};

export default Checkout;