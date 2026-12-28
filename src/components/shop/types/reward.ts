export type CouponStatus = "Available" | "Expiring Soon" | "Used";

export interface CouponRecord {
  id: string;
  code: string;
  badge: string;
  title: string;
  description: string;
  minOrder: number;
  maxDiscount?: number;
  expiresAt: string;
  status: CouponStatus;
}

export interface CreditTransaction {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  amount: number;
  type: "credit" | "debit";
}

// Replace with RTK Query wallet/coupons responses once connected to Go backend
export const INITIAL_STORE_CREDIT = 1499;

export const MOCK_COUPONS: CouponRecord[] = [
  {
    id: "cp-1",
    code: "COZY15",
    badge: "15% OFF",
    title: "Winter Wardrobe Save",
    description: "Get 15% off up to ₹500 on all dresses, shirts & denim.",
    minOrder: 1999,
    maxDiscount: 500,
    expiresAt: "15 Jan 2027",
    status: "Available",
  },
  {
    id: "cp-2",
    code: "FREESHIP",
    badge: "FREE DELIVERY",
    title: "Zero Shipping Fee",
    description: "Waives express shipping on your next boutique order.",
    minOrder: 699,
    expiresAt: "31 Dec 2026",
    status: "Expiring Soon",
  },
  {
    id: "cp-3",
    code: "FIRSTDROP",
    badge: "₹250 OFF",
    title: "New Arrival Flat Bonus",
    description: "Flat ₹250 instant savings on fresh ethnic & knitwear drops.",
    minOrder: 1499,
    expiresAt: "31 Jan 2027",
    status: "Available",
  },
  {
    id: "cp-4",
    code: "WELCOME200",
    badge: "₹200 OFF",
    title: "First Order Welcome Gift",
    description: "Applied on your first boutique checkout.",
    minOrder: 999,
    expiresAt: "Used on 02 Dec 2026",
    status: "Used",
  },
];

export const MOCK_CREDIT_LEDGER: CreditTransaction[] = [
  {
    id: "tx-1",
    title: "Return Refund · RET-2041",
    subtitle: "Biba Blossom Embroidered Kurti",
    date: "20 Dec 2026",
    amount: 1499,
    type: "credit",
  },
  {
    id: "tx-2",
    title: "Applied on Order ORD-9823",
    subtitle: "Checkout wallet redemption",
    date: "14 Dec 2026",
    amount: 300,
    type: "debit",
  },
  {
    id: "tx-3",
    title: "Atelier Club Welcome Credit",
    subtitle: "Account signup bonus",
    date: "02 Dec 2026",
    amount: 300,
    type: "credit",
  },
];