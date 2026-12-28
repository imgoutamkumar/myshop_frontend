export type ReturnStatus =
  | "Requested"
  | "Pickup Scheduled"
  | "Quality Check"
  | "Refunded"
  | "Cancelled";

export type RefundMethod =
  | "Original Payment Method"
  | "PikaPika Store Credit";

export interface ReturnCheckpoint {
  id: string;
  status: string;
  location: string;
  timestamp: string;
  completed: boolean;
}

export interface ReturnRecord {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string;
  itemName: string;
  itemVariant: string;
  itemImg: string;
  reason: string;
  requestedAt: string;
  refundAmount: number;
  refundMethod: RefundMethod;
  status: ReturnStatus;
  pickupAgent?: string;
  pickupSlot?: string;
  pickupOtp?: string;
  pickupAddress: string;
  refundRefId?: string;
  etaText: string;
  checkpoints: ReturnCheckpoint[];
}

export const RETURN_STEPS: Exclude<ReturnStatus, "Cancelled">[] = [
  "Requested",
  "Pickup Scheduled",
  "Quality Check",
  "Refunded",
];

export const RETURN_STATUS_STYLES: Record<ReturnStatus, string> = {
  Requested: "bg-amber-100/90 text-amber-800 border-amber-300",
  "Pickup Scheduled": "bg-sky-100/90 text-sky-800 border-sky-300",
  "Quality Check": "bg-purple-100/90 text-purple-800 border-purple-300",
  Refunded: "bg-emerald-100/90 text-emerald-800 border-emerald-300",
  Cancelled: "bg-rose-100/90 text-rose-800 border-rose-300",
};

// Replace with your RTK Query response once connected to Go backend
export const MOCK_RETURNS: ReturnRecord[] = [
  {
    id: "RET-2058",
    orderId: "ORD-9823",
    productId: "p3",
    variantId: "v3_light_blue_32",
    itemName: "Levi's 511 Comfort Stretch Jeans",
    itemVariant: "Light Blue · Size 32",
    itemImg:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=300&q=80",
    reason: "Size or fit issue",
    requestedAt: "27 Dec 2026",
    refundAmount: 2499,
    refundMethod: "Original Payment Method",
    status: "Pickup Scheduled",
    pickupAgent: "PikaExpress Reverse Pickup",
    pickupSlot: "Tomorrow, 10:00 AM – 2:00 PM",
    pickupOtp: "4829",
    pickupAddress: "Flat 302, Rose Garden Residency, Main Road, Ranchi 834001",
    etaText: "Agent arriving tomorrow (10 AM – 2 PM)",
    checkpoints: [
      {
        id: "rc1",
        status: "Return Request Approved",
        location: "PikaPika Automated Check",
        timestamp: "27 Dec, 06:15 PM",
        completed: true,
      },
      {
        id: "rc2",
        status: "Pickup Assigned to Nearest Delivery Partner",
        location: "Ranchi Local Dispatch Hub",
        timestamp: "28 Dec, 09:30 AM",
        completed: true,
      },
      {
        id: "rc3",
        status: "Doorstep Parcel Pickup",
        location: "Keep original tags intact · Share OTP 4829",
        timestamp: "Scheduled tomorrow",
        completed: false,
      },
    ],
  },
  {
    id: "RET-2049",
    orderId: "ORD-9788",
    productId: "p8",
    variantId: "v8_blue_28",
    itemName: "Mango High-Waist Retro Flared Jeans",
    itemVariant: "Blue · Size 28",
    itemImg:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=300&q=80",
    reason: "Color different than expected",
    requestedAt: "22 Dec 2026",
    refundAmount: 2899,
    refundMethod: "Original Payment Method",
    status: "Quality Check",
    pickupAgent: "PikaExpress Reverse Pickup",
    pickupAddress: "Flat 302, Rose Garden Residency, Main Road, Ranchi 834001",
    etaText: "Warehouse QC in progress · Refund within 24 hrs",
    checkpoints: [
      {
        id: "rc4",
        status: "Return Requested",
        location: "PikaPika Online Store",
        timestamp: "22 Dec, 01:10 PM",
        completed: true,
      },
      {
        id: "rc5",
        status: "Parcel Picked Up",
        location: "Ranchi · Verified at doorstep",
        timestamp: "23 Dec, 11:45 AM",
        completed: true,
      },
      {
        id: "rc6",
        status: "Reached Fulfillment Warehouse for QC",
        location: "Kolkata East Fulfillment Warehouse",
        timestamp: "27 Dec, 05:20 PM",
        completed: true,
      },
    ],
  },
  {
    id: "RET-2041",
    orderId: "ORD-9650",
    productId: "p6",
    variantId: "v6_pink_m",
    itemName: "Biba Blossom Embroidered Kurti",
    itemVariant: "Pink · Size M",
    itemImg:
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=300&q=80",
    reason: "Size or fit issue",
    requestedAt: "18 Dec 2026",
    refundAmount: 1499,
    refundMethod: "PikaPika Store Credit",
    status: "Refunded",
    pickupAgent: "PikaExpress Reverse Pickup",
    pickupAddress: "Flat 302, Rose Garden Residency, Main Road, Ranchi 834001",
    refundRefId: "PKP-CR-884120",
    etaText: "₹1,499 credited to PikaPika Wallet on 20 Dec",
    checkpoints: [
      {
        id: "rc7",
        status: "Parcel Picked Up",
        location: "Ranchi",
        timestamp: "19 Dec, 02:15 PM",
        completed: true,
      },
      {
        id: "rc8",
        status: "Quality Check Passed",
        location: "Kolkata East Fulfillment Warehouse",
        timestamp: "20 Dec, 11:05 AM",
        completed: true,
      },
      {
        id: "rc9",
        status: "Refund Credited",
        location: "PikaPika Store Credit · Ref PKP-CR-884120",
        timestamp: "20 Dec, 11:12 AM",
        completed: true,
      },
    ],
  },
];