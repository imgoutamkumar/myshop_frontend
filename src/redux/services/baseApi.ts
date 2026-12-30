import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "https://golang-fashion-backend.onrender.com";

export interface ApiEnvelope<T> {
  status?: boolean;
  success?: boolean;
  message: string;
  data: T;
  total?: number;
}

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: "include",
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as { auth?: { token?: string | null } };
      const token =
        state.auth?.token ||
        (typeof window !== "undefined" ? localStorage.getItem("token") : null);

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    "Cart",
    "Wishlist",
    "Address",
    "Orders",
    "OrderDetail",
    "Reviews",
    "Banners",
    "Coupons",
    "Notifications",
    "AdminProducts",
    "AdminOrders",
    "AdminWarehouses",
    "AdminSettings",
    "AdminWebhooks",
    "AdminAuditLogs",
    "AdminReturns",
    "AdminCustomers",
    "AdminSupport"
  ],
  endpoints: () => ({}),
});

/** Generates a safe UUID for your Go IdempotencyMiddleware header */
export function createIdempotencyKey(prefix = "req"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function buildQuery(params: object | void): string {
  if (!params || typeof params !== "object") return "";
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (key === "status" && value === "All") continue;
    qs.set(key, String(value));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}