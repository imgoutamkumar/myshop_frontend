import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  Lock,
  ShoppingBag,
  Truck,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import AddressFormSheet from "@/components/shop/addresses/AddressFormSheet";
import CheckoutAddressSection from "@/components/shop/checkout/CheckoutAddressSection";
import CheckoutPaymentSection from "@/components/shop/checkout/CheckoutPaymentSection";
import CheckoutOrderSummary from "@/components/shop/checkout/CheckoutOrderSummary";
import OrderSuccessView from "@/components/shop/checkout/OrderSuccessView";

import type {
  AddressFormValues,
  AddressLabel,
  AddressRecord,
} from "@/components/shop/types/address";
import {
  calculateCartTotals,
  type CartItem,
} from "@/components/shop/types/cart";
import {
  COD_HANDLING_FEE,
  COD_MAX_ORDER_VALUE,
  EXPRESS_DELIVERY_FEE,
  type CardPaymentState,
  type DeliverySpeed,
  type PaymentMethod,
  type PlacedOrderSummary,
  type UpiPaymentState,
} from "@/components/shop/types/checkout";
import { formatINR } from "@/components/shop/types/order";
import type { CouponRecord } from "@/components/shop/types/reward";

import {
  useCheckoutMutation,
  useGetCartQuery,
  useValidateCouponMutation,
  useVerifyPaymentMutation,
  type BackendCartItem,
} from "@/redux/services/cartApi";
import {
  useCreateAddressMutation,
  useGetAddressesQuery,
  useLazyCheckServiceabilityQuery,
  type BackendAddress,
} from "@/redux/services/addressApi";
import { createIdempotencyKey } from "@/redux/services/baseApi";
import { openRazorpayCheckout } from "@/utils/razorpay";

interface CheckoutRouteState {
  couponCode?: string | null;
  useStoreCredit?: boolean;
}

function mapBackendAddress(addr: BackendAddress): AddressRecord {
  const labelMap: Record<BackendAddress["AddressType"], AddressLabel> = {
    home: "Home",
    work: "Work",
    other: "Other",
  };
  return {
    id: addr.ID,
    recipientName: addr.FullName,
    phone: addr.Phone,
    street: [addr.AddressLine1, addr.AddressLine2].filter(Boolean).join(", "),
    landmark: addr.Landmark || "",
    city: addr.City,
    state: addr.State,
    pincode: addr.Pincode,
    label: labelMap[addr.AddressType] ?? "Home",
    isDefault: addr.IsDefault,
  };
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

function getApiError(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "object" && err !== null && "data" in err) {
    const data = (err as { data?: { message?: string; error?: string } }).data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  }
  return fallback;
}

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as CheckoutRouteState | null) ?? null;

  const currentUser = useSelector(
    (state: {
      auth?: { user?: { full_name?: string; email?: string; phone?: string } };
    }) => state.auth?.user
  );

  // Live RTK Query state
  const {
    data: cartData,
    isLoading: isCartLoading,
    isError: isCartError,
  } = useGetCartQuery();
  const { data: rawAddresses = [], isLoading: isAddrLoading } =
    useGetAddressesQuery();

  const [createAddress] = useCreateAddressMutation();
  const [validateCoupon] = useValidateCouponMutation();
  const [checkoutMutation] = useCheckoutMutation();
  const [verifyPaymentMutation] = useVerifyPaymentMutation();
  const [checkServiceability, { data: serviceability, isFetching: isCheckingPin }] =
    useLazyCheckServiceabilityQuery();

  const addresses = useMemo(
    () => rawAddresses.map(mapBackendAddress),
    [rawAddresses]
  );

  const items = useMemo(
    () =>
      (cartData?.items ?? [])
        .filter((i) => i.in_stock && i.available_stock > 0)
        .map(mapBackendCartItem),
    [cartData?.items]
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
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

  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderSummary | null>(
    null
  );

  // Stable Idempotency-Key per checkout configuration (enforced by Go IdempotencyMiddleware)
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    createIdempotencyKey("chk")
  );

  // Auto-select default address on load
  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? null;

  // Check Shiprocket pincode serviceability whenever selected address changes
  useEffect(() => {
    if (!selectedAddress?.pincode || selectedAddress.pincode.length !== 6) return;
    checkServiceability({
      pincode: selectedAddress.pincode,
      state: selectedAddress.state,
      cod: true,
    });
  }, [selectedAddress?.pincode, selectedAddress?.state, checkServiceability]);

  // Server-verify any coupon carried over from Cart
  useEffect(() => {
    const code = routeState?.couponCode?.trim();
    const sellingTotal = cartData?.summary?.selling_total ?? 0;
    if (!code || sellingTotal <= 0) return;

    validateCoupon({ code, order_total: sellingTotal })
      .unwrap()
      .then((res) => {
        setAppliedCoupon({
          id: res.code,
          code: res.code,
          badge: `₹${Math.round(res.discount_applied)} OFF`,
          title: res.code,
          description: "Verified coupon",
          minOrder: 0,
          expiresAt: "Applied",
          status: "Available",
        });
      })
      .catch(() => setAppliedCoupon(null));
  }, [routeState?.couponCode, cartData?.summary?.selling_total, validateCoupon]);

  const totals = useMemo(
    () => calculateCartTotals(items, appliedCoupon, false, 0),
    [items, appliedCoupon]
  );

  const expressFee = deliverySpeed === "express" ? EXPRESS_DELIVERY_FEE : 0;
  const preCodDue = totals.finalPayable + expressFee;
  const codBlockedByPin =
    serviceability !== undefined && !serviceability.cod_available;
  const codBlockedByCart = (cartData?.items ?? []).some(
    (i) => i.in_stock && !i.is_cod_available
  );
  const codFee =
    preCodDue > 0 && paymentMethod === "cod" ? COD_HANDLING_FEE : 0;
  const finalAmountDue = Math.round((preCodDue + codFee) * 100) / 100;

  // Auto-switch off COD if order exceeds ₹5,000 cap or pincode/item disallows COD
  useEffect(() => {
    if (
      paymentMethod === "cod" &&
      (totals.sellingTotal > COD_MAX_ORDER_VALUE ||
        codBlockedByPin ||
        codBlockedByCart)
    ) {
      setPaymentMethod("upi");
    }
  }, [paymentMethod, totals.sellingTotal, codBlockedByPin, codBlockedByCart]);

  // Rotate Idempotency-Key whenever order parameters change
  useEffect(() => {
    setIdempotencyKey(createIdempotencyKey("chk"));
  }, [selectedAddressId, deliverySpeed, paymentMethod, appliedCoupon?.code]);

  const handleSaveNewAddress = async (values: AddressFormValues) => {
    setPaymentError(null);
    try {
      const created = await createAddress({
        full_name: values.recipientName,
        phone: values.phone,
        address_line1: values.street,
        landmark: values.landmark,
        city: values.city,
        state: values.state,
        pincode: values.pincode,
        address_type: values.label.toLowerCase() as "home" | "work" | "other",
        is_default: values.isDefault || addresses.length === 0,
      }).unwrap();

      setSelectedAddressId(created.ID);
      setAddressSheetOpen(false);
    } catch (err) {
      setPaymentError(getApiError(err, "Failed to save delivery address."));
    }
  };

  const handlePlaceOrder = async () => {
    if (isPlacing) return;
    setPaymentError(null);

    if (!selectedAddress) {
      setPaymentError("Please select or add a delivery address to continue.");
      return;
    }
    if (serviceability && !serviceability.serviceable) {
      setPaymentError(
        `Sorry, pincode ${selectedAddress.pincode} is currently unserviceable.`
      );
      return;
    }
    if (paymentMethod === "cod" && (codBlockedByPin || codBlockedByCart)) {
      setPaymentError("Cash on Delivery is unavailable for this pincode or item. Please pay via UPI/Card.");
      setPaymentMethod("upi");
      return;
    }

    setIsPlacing(true);
    const snapshotItems = [...items];
    const snapshotAddress = { ...selectedAddress };

    try {
      // 1. Atomic Go Checkout (Idempotency-Key + stock reservation + Razorpay order init)
      const checkoutRes = await checkoutMutation({
        address_id: selectedAddress.id,
        payment_method: paymentMethod === "cod" ? "cod" : paymentMethod,
        delivery_speed: deliverySpeed,
        coupon_code: appliedCoupon?.code,
        idempotency_key: idempotencyKey,
      }).unwrap();

      const etaText = serviceability?.estimated_days
        ? `Estimated delivery in ${serviceability.estimated_days} days`
        : deliverySpeed === "express"
          ? "Arriving in 1–2 business days"
          : "Arriving in 3–5 business days";

      // 2A. COD Flow
      if (paymentMethod === "cod" || !checkoutRes.razorpay_order_id) {
        setPlacedOrder({
          orderId: checkoutRes.order_number || checkoutRes.order_id,
          placedAt: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          etaText,
          paymentLabel: "Cash on Delivery",
          totalPaid: checkoutRes.amount_inr ?? finalAmountDue,
          address: snapshotAddress,
          items: snapshotItems,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // 2B. Prepaid Flow — PCI-safe Razorpay modal (collects UPI/Card directly)
      const rpResponse = await openRazorpayCheckout({
        key:
          checkoutRes.razorpay_key_id ||
          import.meta.env.VITE_RAZORPAY_KEY_ID ||
          "",
        amountPaise:
          checkoutRes.amount_paise || Math.round(finalAmountDue * 100),
        currency: checkoutRes.currency || "INR",
        orderId: checkoutRes.razorpay_order_id,
        orderNumber: checkoutRes.order_number,
        customerName: currentUser?.full_name || selectedAddress.recipientName,
        customerEmail: currentUser?.email || "",
        customerPhone: selectedAddress.phone,
        preferredMethod: paymentMethod === "card" ? "card" : "upi",
      });

      // 3. Server-side HMAC-SHA256 verification & payment confirmation
      const verified = await verifyPaymentMutation({
        razorpay_order_id: rpResponse.razorpay_order_id,
        razorpay_payment_id: rpResponse.razorpay_payment_id,
        razorpay_signature: rpResponse.razorpay_signature,
      }).unwrap();

      setPlacedOrder({
        orderId: verified.order_number || checkoutRes.order_number,
        placedAt: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        etaText,
        paymentLabel:
          paymentMethod === "upi" ? "UPI · Razorpay" : "Card · Razorpay",
        totalPaid: checkoutRes.amount_inr ?? finalAmountDue,
        address: snapshotAddress,
        items: snapshotItems,
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setPaymentError(
        getApiError(err, "Could not complete checkout. Please try again.")
      );
      // Fresh key so the user can cleanly start a new attempt after an error/dismissal
      setIdempotencyKey(createIdempotencyKey("chk"));
    } finally {
      setIsPlacing(false);
    }
  };

  const isInitialLoading = isCartLoading || isAddrLoading;

  return (
    <div className="relative min-h-screen w-full text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AbstractCuteBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#F9DFEA]/70 via-[#F5D2DF]/55 to-[#F1C5D5]/70"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-7 pb-28 lg:pb-20 space-y-2.5 sm:space-y-5">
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
                    Razorpay encrypted checkout &amp; verified Shiprocket delivery
                  </p>
                </div>
              </div>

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

        {placedOrder ? (
          <div className="pt-2 sm:pt-4">
            <OrderSuccessView order={placedOrder} />
          </div>
        ) : isInitialLoading ? (
          <section className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/95 p-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C8557A]" />
            <p className="text-xs font-bold text-[#754E59]">
              Preparing your secure checkout...
            </p>
          </section>
        ) : isCartError ? (
          <section className="rounded-2xl border border-[#DC819E] bg-[#FCE2EB]/95 p-8 text-center space-y-2">
            <AlertCircle className="w-7 h-7 text-[#B8305B] mx-auto" />
            <p className="text-sm font-bold text-[#962247]">
              Unable to load your bag right now.
            </p>
            <button
              type="button"
              onClick={() => navigate("/shop/cart")}
              className="px-5 py-2 rounded-full bg-[#46242E] text-white text-xs font-bold cursor-pointer"
            >
              Back to Bag
            </button>
          </section>
        ) : items.length === 0 ? (
          <section className="rounded-2xl sm:rounded-[2rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 p-8 sm:p-12 text-center shadow-sm space-y-3">
            <ShoppingBag className="w-8 h-8 text-[#C8557A] mx-auto" />
            <h2 className="text-lg font-serif font-semibold text-[#3E2329]">
              Nothing in stock to check out
            </h2>
            <Link
              to="/shop/products"
              className="inline-flex px-6 py-2.5 rounded-full bg-gradient-to-r from-[#CF5A7F] to-[#B04064] text-white text-xs font-bold shadow-sm"
            >
              Explore Crochet Shop
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 lg:gap-6 items-start">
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

              {/* Live Shiprocket Pincode Serviceability Strip */}
              {selectedAddress && (
                <div className="rounded-2xl border border-[#E8B7C7] bg-[#FFF6F9]/90 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#5C3942]">
                    <Truck className="w-4 h-4 text-[#B54368] shrink-0" />
                    {isCheckingPin ? (
                      "Checking courier serviceability..."
                    ) : serviceability ? (
                      serviceability.serviceable ? (
                        <span>
                          Deliverable to{" "}
                          <strong className="text-[#3E2329]">
                            {selectedAddress.pincode}
                          </strong>{" "}
                          in ~{serviceability.estimated_days} days
                          {serviceability.cod_available
                            ? " · COD available"
                            : " · Prepaid only"}
                        </span>
                      ) : (
                        <span className="text-[#962247] font-bold">
                          Pincode {selectedAddress.pincode} is currently unserviceable
                        </span>
                      )
                    ) : (
                      <span>Delivering to pincode {selectedAddress.pincode}</span>
                    )}
                  </span>
                </div>
              )}

              <CheckoutPaymentSection
                paymentMethod={paymentMethod}
                payableAmount={finalAmountDue}
                orderValueBeforeCredit={
                  codBlockedByPin || codBlockedByCart
                    ? COD_MAX_ORDER_VALUE + 1
                    : totals.sellingTotal
                }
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

      {/* Sticky Mobile Pay Dock */}
      {!placedOrder && !isInitialLoading && items.length > 0 && (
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
              disabled={
                isPlacing || (serviceability ? !serviceability.serviceable : false)
              }
              onClick={handlePlaceOrder}
              className="flex-1 max-w-[240px] inline-flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-5 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] disabled:opacity-55 text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(182,66,104,0.38)] active:scale-[0.98] transition-all cursor-pointer"
            >
              {isPlacing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {paymentMethod === "cod" ? "Place COD Order" : "Pay via Razorpay"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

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