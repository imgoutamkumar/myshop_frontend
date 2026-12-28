export type TimeframeKey = "today" | "7d" | "30d" | "90d";

export type AdminOrderStatus =
  | "Pending"
  | "Packed"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type AdminReturnStatus =
  | "Requested"
  | "Pickup Assigned"
  | "QC Pending"
  | "Refunded";

export interface KpiMetrics {
  grossRevenue: number;
  revenueDelta: number;
  totalOrders: number;
  ordersDelta: number;
  pendingDispatch: number;
  activeRiders: number;
  pendingReturns: number;
  refundLiability: number;
  avgOrderValue: number;
  aovDelta: number;
  lowStockCount: number;
}

export interface ChartPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface PaymentSplitItem {
  method: "UPI" | "Card" | "COD" | "Store Credit";
  percent: number;
  amount: number;
  barClass: string;
}

export interface WarehouseNode {
  id: string;
  name: string;
  city: string;
  pendingPickups: number;
  activeRiders: number;
  totalRiders: number;
  capacityPercent: number;
  lowStockSkus: number;
  status: "Optimal" | "High Load" | "Attention";
}

export interface AdminOrderRow {
  id: string;
  customerName: string;
  customerPhone: string;
  city: string;
  pincode: string;
  warehouse: string;
  rider: string;
  itemsCount: number;
  payment: "UPI · Paid" | "Card · Paid" | "COD · Pending";
  total: number;
  status: AdminOrderStatus;
  placedAt: string;
}

export interface AdminReturnRow {
  id: string;
  orderId: string;
  customerName: string;
  itemName: string;
  reason: string;
  pickupOtp: string;
  warehouse: string;
  refundAmount: number;
  refundMethod: "Original Payment" | "Store Credit";
  status: AdminReturnStatus;
  requestedAt: string;
}

export interface LowStockSku {
  sku: string;
  productId: string;
  productName: string;
  variant: string;
  warehouse: string;
  stock: number;
  reorderLevel: number;
  price: number;
}

export const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

export const formatCompactINR = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${amount}`;
};

export const ORDER_BADGE: Record<AdminOrderStatus, string> = {
  Pending: "bg-amber-100/90 text-amber-800 border-amber-300",
  Packed: "bg-sky-100/90 text-sky-800 border-sky-300",
  "Out for Delivery": "bg-indigo-100/90 text-indigo-800 border-indigo-300",
  Delivered: "bg-emerald-100/90 text-emerald-800 border-emerald-300",
  Cancelled: "bg-rose-100/90 text-rose-800 border-rose-300",
};

export const RETURN_BADGE: Record<AdminReturnStatus, string> = {
  Requested: "bg-amber-100/90 text-amber-800 border-amber-300",
  "Pickup Assigned": "bg-sky-100/90 text-sky-800 border-sky-300",
  "QC Pending": "bg-purple-100/90 text-purple-800 border-purple-300",
  Refunded: "bg-emerald-100/90 text-emerald-800 border-emerald-300",
};

// Replace with RTK Query `useGetAdminDashboardQuery({ range })` once Go API endpoints are wired
export const MOCK_KPI_BY_RANGE: Record<TimeframeKey, KpiMetrics> = {
  today: {
    grossRevenue: 148920,
    revenueDelta: 14.2,
    totalOrders: 68,
    ordersDelta: 9.6,
    pendingDispatch: 14,
    activeRiders: 19,
    pendingReturns: 5,
    refundLiability: 9495,
    avgOrderValue: 2190,
    aovDelta: 4.1,
    lowStockCount: 6,
  },
  "7d": {
    grossRevenue: 986450,
    revenueDelta: 18.4,
    totalOrders: 462,
    ordersDelta: 12.1,
    pendingDispatch: 23,
    activeRiders: 24,
    pendingReturns: 11,
    refundLiability: 21890,
    avgOrderValue: 2135,
    aovDelta: 5.6,
    lowStockCount: 6,
  },
  "30d": {
    grossRevenue: 4128900,
    revenueDelta: 22.8,
    totalOrders: 1945,
    ordersDelta: 16.5,
    pendingDispatch: 23,
    activeRiders: 24,
    pendingReturns: 19,
    refundLiability: 38420,
    avgOrderValue: 2122,
    aovDelta: 3.9,
    lowStockCount: 6,
  },
  "90d": {
    grossRevenue: 11840500,
    revenueDelta: 29.3,
    totalOrders: 5610,
    ordersDelta: 21.0,
    pendingDispatch: 23,
    activeRiders: 24,
    pendingReturns: 19,
    refundLiability: 38420,
    avgOrderValue: 2110,
    aovDelta: 6.2,
    lowStockCount: 6,
  },
};

export const MOCK_CHART_BY_RANGE: Record<TimeframeKey, ChartPoint[]> = {
  today: [
    { label: "9 AM", revenue: 14200, orders: 7 },
    { label: "11 AM", revenue: 26800, orders: 12 },
    { label: "1 PM", revenue: 21400, orders: 10 },
    { label: "3 PM", revenue: 31500, orders: 14 },
    { label: "5 PM", revenue: 24900, orders: 11 },
    { label: "7 PM", revenue: 30120, orders: 14 },
  ],
  "7d": [
    { label: "Tue", revenue: 112400, orders: 54 },
    { label: "Wed", revenue: 128900, orders: 61 },
    { label: "Thu", revenue: 119600, orders: 56 },
    { label: "Fri", revenue: 158200, orders: 73 },
    { label: "Sat", revenue: 184500, orders: 86 },
    { label: "Sun", revenue: 133930, orders: 64 },
    { label: "Mon", revenue: 148920, orders: 68 },
  ],
  "30d": [
    { label: "W1", revenue: 882000, orders: 418 },
    { label: "W2", revenue: 974500, orders: 460 },
    { label: "W3", revenue: 1096000, orders: 515 },
    { label: "W4", revenue: 1176400, orders: 552 },
  ],
  "90d": [
    { label: "Oct", revenue: 3520000, orders: 1680 },
    { label: "Nov", revenue: 4191600, orders: 1985 },
    { label: "Dec", revenue: 4128900, orders: 1945 },
  ],
};

export const MOCK_PAYMENT_SPLIT: PaymentSplitItem[] = [
  { method: "UPI", percent: 58, amount: 572141, barClass: "bg-[#B53F66]" },
  { method: "Card", percent: 22, amount: 217019, barClass: "bg-[#46242E]" },
  { method: "COD", percent: 14, amount: 138103, barClass: "bg-[#D97A9B]" },
  { method: "Store Credit", percent: 6, amount: 59187, barClass: "bg-[#E29A45]" },
];

export const MOCK_WAREHOUSES: WarehouseNode[] = [
  {
    id: "wh-1",
    name: "Ranchi Central Hub",
    city: "Jharkhand · 834001",
    pendingPickups: 9,
    activeRiders: 8,
    totalRiders: 10,
    capacityPercent: 72,
    lowStockSkus: 2,
    status: "Optimal",
  },
  {
    id: "wh-2",
    name: "Kolkata East Fulfillment",
    city: "West Bengal · 700091",
    pendingPickups: 14,
    activeRiders: 11,
    totalRiders: 12,
    capacityPercent: 89,
    lowStockSkus: 3,
    status: "High Load",
  },
  {
    id: "wh-3",
    name: "Patna North Dispatch",
    city: "Bihar · 800001",
    pendingPickups: 5,
    activeRiders: 5,
    totalRiders: 8,
    capacityPercent: 54,
    lowStockSkus: 1,
    status: "Optimal",
  },
];

export const MOCK_ADMIN_ORDERS: AdminOrderRow[] = [
  {
    id: "ORD-9852",
    customerName: "Ananya Verma",
    customerPhone: "9835124410",
    city: "Ranchi",
    pincode: "834001",
    warehouse: "Ranchi Central Hub",
    rider: "Unassigned",
    itemsCount: 2,
    payment: "UPI · Paid",
    total: 3498,
    status: "Pending",
    placedAt: "12 mins ago",
  },
  {
    id: "ORD-9851",
    customerName: "Rohan Chatterjee",
    customerPhone: "9830441129",
    city: "Kolkata",
    pincode: "700091",
    warehouse: "Kolkata East",
    rider: "Amit Das",
    itemsCount: 1,
    payment: "COD · Pending",
    total: 2499,
    status: "Packed",
    placedAt: "38 mins ago",
  },
  {
    id: "ORD-9849",
    customerName: "Priya Sinha",
    customerPhone: "9431188201",
    city: "Jamshedpur",
    pincode: "831001",
    warehouse: "Ranchi Central Hub",
    rider: "Vikram Mahto",
    itemsCount: 3,
    payment: "Card · Paid",
    total: 5297,
    status: "Out for Delivery",
    placedAt: "2 hrs ago",
  },
  {
    id: "ORD-9846",
    customerName: "Saurabh Mishra",
    customerPhone: "9123409876",
    city: "Patna",
    pincode: "800001",
    warehouse: "Patna North",
    rider: "Ravi Kumar",
    itemsCount: 1,
    payment: "UPI · Paid",
    total: 1299,
    status: "Delivered",
    placedAt: "5 hrs ago",
  },
  {
    id: "ORD-9844",
    customerName: "Meera Nair",
    customerPhone: "9876012345",
    city: "Ranchi",
    pincode: "834002",
    warehouse: "Ranchi Central Hub",
    rider: "Unassigned",
    itemsCount: 1,
    payment: "COD · Pending",
    total: 1999,
    status: "Pending",
    placedAt: "6 hrs ago",
  },
];

export const MOCK_ADMIN_RETURNS: AdminReturnRow[] = [
  {
    id: "RET-2058",
    orderId: "ORD-9823",
    customerName: "Goutam Kumar",
    itemName: "Levi's 511 Slim Fit Jeans (32)",
    reason: "Size or fit issue",
    pickupOtp: "4829",
    warehouse: "Ranchi Central Hub",
    refundAmount: 2499,
    refundMethod: "Original Payment",
    status: "Pickup Assigned",
    requestedAt: "Today, 9:30 AM",
  },
  {
    id: "RET-2049",
    orderId: "ORD-9788",
    customerName: "Neha Tiwari",
    itemName: "Mango High-Waist Jeans (28)",
    reason: "Color mismatch",
    pickupOtp: "6190",
    warehouse: "Kolkata East",
    refundAmount: 2899,
    refundMethod: "Store Credit",
    status: "QC Pending",
    requestedAt: "Yesterday",
  },
  {
    id: "RET-2046",
    orderId: "ORD-9770",
    customerName: "Karan Raj",
    itemName: "Roadster Checked Shirt (L)",
    reason: "Damaged button",
    pickupOtp: "3314",
    warehouse: "Patna North",
    refundAmount: 1299,
    refundMethod: "Original Payment",
    status: "Requested",
    requestedAt: "Yesterday",
  },
];

export const MOCK_LOW_STOCK: LowStockSku[] = [
  {
    sku: "HM002-YEL-S",
    productId: "p2",
    productName: "H&M Floral Breeze Summer Dress",
    variant: "Yellow · Size S",
    warehouse: "Kolkata East",
    stock: 3,
    reorderLevel: 15,
    price: 1999,
  },
  {
    sku: "RS001-BLU-L",
    productId: "p1",
    productName: "Roadster Checked Overshirt",
    variant: "Blue · Size L",
    warehouse: "Ranchi Central Hub",
    stock: 4,
    reorderLevel: 15,
    price: 1299,
  },
  {
    sku: "BB006-PNK-M",
    productId: "p6",
    productName: "Biba Embroidered Kurti",
    variant: "Pink · Size M",
    warehouse: "Kolkata East",
    stock: 0,
    reorderLevel: 12,
    price: 1499,
  },
  {
    sku: "ZR004-BLK-S",
    productId: "p4",
    productName: "Zara Soft Ribbed Knit Top",
    variant: "Black · Size S",
    warehouse: "Patna North",
    stock: 2,
    reorderLevel: 10,
    price: 899,
  },
];