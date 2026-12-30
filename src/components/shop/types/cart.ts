import type { CouponRecord } from "./reward";

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  sku: string;
  name: string;
  brand: string;
  color: string;
  size: string;
  price: number;
  originalPrice: number;
  qty: number;
  stock: number;
  img: string;
  deliveryEstimate: string;
}

export interface CartTotals {
  inStockQty: number;
  mrpTotal: number;
  sellingTotal: number;
  productDiscount: number;
  couponDiscount: number;
  shippingFee: number;
  storeCreditUsed: number;
  finalPayable: number;
  totalSavings: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
}

export const FREE_SHIPPING_THRESHOLD = 1499;
export const STANDARD_SHIPPING_FEE = 79;

export function calculateCouponDiscount(
  coupon: CouponRecord | null,
  sellingTotal: number,
  baseShippingFee: number
): { discount: number; waivesShipping: boolean; eligible: boolean } {
  if (!coupon || coupon.status === "Used" || sellingTotal <= 0) {
    return { discount: 0, waivesShipping: false, eligible: false };
  }

  if (sellingTotal < coupon.minOrder) {
    return { discount: 0, waivesShipping: false, eligible: false };
  }

  const code = coupon.code.toUpperCase();
  if (code === "FREESHIP") {
    return {
      discount: baseShippingFee,
      waivesShipping: true,
      eligible: true,
    };
  }
  if (code === "COZY15") {
    const raw = Math.round(sellingTotal * 0.15);
    return {
      discount: Math.min(raw, coupon.maxDiscount ?? 500),
      waivesShipping: false,
      eligible: true,
    };
  }
  if (code === "FIRSTDROP") {
    return {
      discount: Math.min(250, sellingTotal),
      waivesShipping: false,
      eligible: true,
    };
  }

  // Fallback for future percentage/flat backend coupons
  return {
    discount: Math.min(coupon.maxDiscount ?? 150, sellingTotal),
    waivesShipping: false,
    eligible: true,
  };
}

export function calculateCartTotals(
  items: CartItem[],
  appliedCoupon: CouponRecord | null,
  useStoreCredit: boolean,
  availableCredit: number,
  serverCouponDiscount?: number
): CartTotals {
  const activeItems = items.filter((i) => i.stock > 0);

  const inStockQty = activeItems.reduce((sum, i) => sum + i.qty, 0);
  const mrpTotal = activeItems.reduce(
    (sum, i) => sum + Math.max(i.originalPrice, i.price) * i.qty,
    0
  );
  const sellingTotal = activeItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const productDiscount = Math.max(0, mrpTotal - sellingTotal);

  const baseShipping =
    sellingTotal === 0 || sellingTotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;

  const couponCalc =
    serverCouponDiscount !== undefined
      ? {
          discount: Math.min(serverCouponDiscount, sellingTotal),
          waivesShipping: false,
          eligible: serverCouponDiscount > 0,
        }
      : calculateCouponDiscount(appliedCoupon, sellingTotal, baseShipping);

  const shippingFee = couponCalc.waivesShipping ? 0 : baseShipping;
  const couponDiscount = couponCalc.waivesShipping ? 0 : couponCalc.discount;

  const preCreditTotal = Math.max(
    0,
    sellingTotal - couponDiscount + shippingFee
  );
  const storeCreditUsed = useStoreCredit
    ? Math.min(availableCredit, preCreditTotal)
    : 0;

  const finalPayable = Math.max(0, preCreditTotal - storeCreditUsed);
  const totalSavings =
    productDiscount +
    couponDiscount +
    (couponCalc.waivesShipping ? baseShipping : 0) +
    (sellingTotal >= FREE_SHIPPING_THRESHOLD ? STANDARD_SHIPPING_FEE : 0);

  const freeShippingRemaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - sellingTotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((sellingTotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return {
    inStockQty,
    mrpTotal,
    sellingTotal,
    productDiscount,
    couponDiscount,
    shippingFee,
    storeCreditUsed,
    finalPayable,
    totalSavings,
    freeShippingRemaining,
    freeShippingProgress,
  };
}

// Replace with RTK Query `useGetCartQuery()` once connected to Go backend
export const MOCK_CART_ITEMS: CartItem[] = [
  {
    id: "cart-1",
    productId: "p2",
    variantId: "v2_yellow_m",
    sku: "HM002-YEL-M",
    name: "H&M Floral Breeze Summer Dress",
    brand: "H&M",
    color: "Yellow",
    size: "M",
    price: 1999,
    originalPrice: 2220,
    qty: 1,
    stock: 15,
    img: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=400&q=85",
    deliveryEstimate: "2–4 days",
  },
  {
    id: "cart-2",
    productId: "p4",
    variantId: "v4_white_s",
    sku: "ZR004-WHT-S",
    name: "Zara Soft Ribbed Knit Top",
    brand: "Zara",
    color: "White",
    size: "S",
    price: 899,
    originalPrice: 899,
    qty: 1,
    stock: 4,
    img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=400&q=85",
    deliveryEstimate: "2–4 days",
  },
  {
    id: "cart-3",
    productId: "p1",
    variantId: "v1_red_m",
    sku: "RS001-RED-M",
    name: "Roadster Checked Everyday Overshirt",
    brand: "Roadster",
    color: "Red",
    size: "M",
    price: 1299,
    originalPrice: 1625,
    qty: 1,
    stock: 20,
    img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=85",
    deliveryEstimate: "3–5 days",
  },
];