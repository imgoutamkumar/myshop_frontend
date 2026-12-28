import type { AddressRecord } from "./address";
import type { CartItem } from "./cart";

export type PaymentMethod = "upi" | "card" | "cod";
export type DeliverySpeed = "standard" | "express";

export interface UpiPaymentState {
  app: "gpay" | "phonepe" | "paytm" | "other";
  vpa: string;
}

export interface CardPaymentState {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

export interface PlacedOrderSummary {
  orderId: string;
  placedAt: string;
  etaText: string;
  paymentLabel: string;
  totalPaid: number;
  address: AddressRecord;
  items: CartItem[];
}

export const EXPRESS_DELIVERY_FEE = 99;
export const COD_HANDLING_FEE = 29;
export const COD_MAX_ORDER_VALUE = 5000;

/** Validates standard Indian UPI VPA format like name@okaxis or 9876543210@ybl */
export const isValidUpiId = (vpa: string) =>
  /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(vpa.trim());

/** Formats digits into 4-digit groups: 4111 1111 1111 1111 */
export const formatCardNumber = (raw: string) =>
  raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

/** Formats digits into MM/YY */
export const formatCardExpiry = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export const isValidCardExpiry = (expiry: string) => {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
};