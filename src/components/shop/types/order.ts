export type OrderStatus =
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export interface OrderItem {
  productId: string;
  variantId?: string;
  name: string;
  variant: string;
  qty: number;
  price: number;
  img: string;
}

export interface ShipmentCheckpoint {
  id: string;
  status: string;
  location: string;
  timestamp: string;
  completed: boolean;
}

export interface OrderRecord {
  id: string;
  date: string;
  status: OrderStatus;
  paymentMethod: string;
  etaText: string;
  trackingId: string;
  courier: string;
  shippingName: string;
  shippingAddress: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
  checkpoints: ShipmentCheckpoint[];
}

export interface ReturnRequestPayload {
  orderId: string;
  itemName: string;
  reason: string;
  refundMethod: "Original Payment Method" | "PikaPika Store Credit";
  note: string;
}

export const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

export const ORDER_STEPS: Exclude<OrderStatus, "Cancelled">[] = [
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  Processing: "bg-amber-100/90 text-amber-800 border-amber-300",
  Shipped: "bg-sky-100/90 text-sky-800 border-sky-300",
  "Out for Delivery": "bg-indigo-100/90 text-indigo-800 border-indigo-300",
  Delivered: "bg-emerald-100/90 text-emerald-800 border-emerald-300",
  Cancelled: "bg-rose-100/90 text-rose-800 border-rose-300",
};

// Replace with your RTK Query response once connected to Go backend
export const MOCK_ORDERS: OrderRecord[] = [
  {
    id: "ORD-9841",
    date: "26 Dec 2026",
    status: "Out for Delivery",
    paymentMethod: "UPI · Paid",
    etaText: "Arriving today by 8:00 PM",
    trackingId: "PKP-TRK-77291",
    courier: "PikaExpress Local",
    shippingName: "Goutam Kumar",
    shippingAddress: "Flat 302, Rose Garden Residency, Main Road, Ranchi 834001",
    subtotal: 3198,
    discount: 300,
    shippingFee: 0,
    total: 2898,
    items: [
      {
        productId: "p2",
        variantId: "v2_yellow_m",
        name: "H&M Floral Breeze Summer Dress",
        variant: "Yellow · Size M",
        qty: 1,
        price: 1999,
        img: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=300&q=80",
      },
      {
        productId: "p4",
        variantId: "v4_white_s",
        name: "Zara Soft Ribbed Knit Top",
        variant: "White · Size S",
        qty: 1,
        price: 899,
        img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=300&q=80",
      },
    ],
    checkpoints: [
      {
        id: "c1",
        status: "Order Confirmed & Packed",
        location: "Kolkata East Fulfillment Warehouse",
        timestamp: "26 Dec, 11:20 AM",
        completed: true,
      },
      {
        id: "c2",
        status: "Picked Up by Delivery Partner",
        location: "Kolkata Hub",
        timestamp: "26 Dec, 06:45 PM",
        completed: true,
      },
      {
        id: "c3",
        status: "Arrived at Local Hub",
        location: "Ranchi Central Sorting Hub",
        timestamp: "28 Dec, 07:10 AM",
        completed: true,
      },
      {
        id: "c4",
        status: "Out for Delivery",
        location: "Ranchi · Partner on the way",
        timestamp: "28 Dec, 10:30 AM",
        completed: true,
      },
    ],
  },
  {
    id: "ORD-9850",
    date: "28 Dec 2026",
    status: "Processing",
    paymentMethod: "COD · Pending",
    etaText: "Estimated delivery by 01 Jan 2027",
    trackingId: "PKP-TRK-77904",
    courier: "Assigning nearest warehouse",
    shippingName: "Goutam Kumar",
    shippingAddress: "Flat 302, Rose Garden Residency, Main Road, Ranchi 834001",
    subtotal: 1499,
    discount: 0,
    shippingFee: 0,
    total: 1499,
    items: [
      {
        productId: "p6",
        variantId: "v6_pink_m",
        name: "Biba Blossom Embroidered Kurti",
        variant: "Pink · Size M",
        qty: 1,
        price: 1499,
        img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=300&q=80",
      },
    ],
    checkpoints: [
      {
        id: "c5",
        status: "Order Placed",
        location: "PikaPika Online Store",
        timestamp: "28 Dec, 04:15 PM",
        completed: true,
      },
      {
        id: "c6",
        status: "Routing to Nearest Warehouse",
        location: "Stock verified · Awaiting pickup",
        timestamp: "In progress",
        completed: false,
      },
    ],
  },
  {
    id: "ORD-9823",
    date: "14 Dec 2026",
    status: "Delivered",
    paymentMethod: "Card · Paid",
    etaText: "Delivered on 17 Dec 2026",
    trackingId: "PKP-TRK-76104",
    courier: "PikaExpress Local",
    shippingName: "Goutam Kumar",
    shippingAddress: "Flat 302, Rose Garden Residency, Main Road, Ranchi 834001",
    subtotal: 2940,
    discount: 441,
    shippingFee: 0,
    total: 2499,
    items: [
      {
        productId: "p3",
        variantId: "v3_light_blue_32",
        name: "Levi's 511 Comfort Stretch Jeans",
        variant: "Light Blue · Size 32",
        qty: 1,
        price: 2499,
        img: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=300&q=80",
      },
    ],
    checkpoints: [
      {
        id: "c7",
        status: "Order Confirmed & Packed",
        location: "Kolkata Warehouse",
        timestamp: "14 Dec, 02:10 PM",
        completed: true,
      },
      {
        id: "c8",
        status: "Shipped",
        location: "In transit to Ranchi",
        timestamp: "15 Dec, 09:00 AM",
        completed: true,
      },
      {
        id: "c9",
        status: "Delivered",
        location: "Handed to recipient · Ranchi",
        timestamp: "17 Dec, 01:40 PM",
        completed: true,
      },
    ],
  },
];