import { baseApi, createIdempotencyKey, type ApiEnvelope } from "./baseApi";

export interface BackendCartItem {
  id: string;
  variant_id: string;
  product_id: string;
  product_name: string;
  product_slug?: string;
  brand_name: string;
  sku: string;
  image_url: string;
  attributes?: Record<string, string>;
  price: number;
  discount_percent: number;
  final_price: number;
  line_total: number;
  quantity: number;
  available_stock: number;
  in_stock: boolean;
  is_cod_available: boolean;
  is_returnable: boolean;
}

export interface BackendCartSummary {
  total_items: number;
  in_stock_items: number;
  mrp_total: number;
  product_discount: number;
  selling_total: number;
  shipping_fee: number;
  free_ship_above: number;
  payable_total: number;
}

export interface BackendCartResponse {
  cart_id?: string;
  items: BackendCartItem[];
  summary: BackendCartSummary;
}

export interface CheckoutPayload {
  address_id: string;
  payment_method: "cod" | "upi" | "card" | "prepaid" | "razorpay";
  delivery_speed?: "standard" | "express";
  coupon_code?: string;
  idempotency_key?: string;
}

export interface CheckoutResponse {
  order_id: string;
  order_number: string;
  payment_method?: string;
  razorpay_order_id?: string;
  razorpay_key_id?: string;
  amount_paise?: number;
  amount_inr: number;
  currency?: string;
  status?: string;
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface ValidateCouponResponse {
  code: string;
  discount_type: "percent" | "flat";
  discount_applied: number;
  final_payable: number;
}

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<BackendCartResponse, void>({
      query: () => "/cart/items",
      transformResponse: (res: ApiEnvelope<BackendCartResponse>) => res.data,
      providesTags: ["Cart"],
    }),

    addCartItem: builder.mutation<
      BackendCartResponse,
      { variant_id: string; quantity: number }
    >({
      query: (body) => ({
        url: "/cart/item",
        method: "POST",
        body,
      }),
      transformResponse: (res: ApiEnvelope<BackendCartResponse>) => res.data,
      invalidatesTags: ["Cart"],
    }),

    updateCartItemQty: builder.mutation<
      BackendCartResponse,
      { variantId: string; quantity: number }
    >({
      query: ({ variantId, quantity }) => ({
        url: `/cart/item/${variantId}`,
        method: "PATCH",
        body: { quantity },
      }),
      transformResponse: (res: ApiEnvelope<BackendCartResponse>) => res.data,
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<BackendCartResponse, string>({
      query: (variantId) => ({
        url: `/cart/item/${variantId}`,
        method: "DELETE",
      }),
      transformResponse: (res: ApiEnvelope<BackendCartResponse>) => res.data,
      invalidatesTags: ["Cart"],
    }),

    clearCart: builder.mutation<BackendCartResponse, void>({
      query: () => ({
        url: "/cart/clear",
        method: "DELETE",
      }),
      transformResponse: (res: ApiEnvelope<BackendCartResponse>) => res.data,
      invalidatesTags: ["Cart"],
    }),

    validateCoupon: builder.mutation<
      ValidateCouponResponse,
      { code: string; order_total: number }
    >({
      query: (body) => ({
        url: "/cart/validate-coupon",
        method: "POST",
        body,
      }),
      transformResponse: (res: ApiEnvelope<ValidateCouponResponse>) => res.data,
    }),

    checkout: builder.mutation<CheckoutResponse, CheckoutPayload>({
      query: ({ idempotency_key, ...body }) => ({
        url: "/cart/checkout",
        method: "POST",
        headers: {
          "Idempotency-Key": idempotency_key || createIdempotencyKey("chk"),
        },
        body,
      }),
      transformResponse: (res: ApiEnvelope<CheckoutResponse>) => res.data,
      invalidatesTags: ["Cart", "Orders", "AdminOrders"],
    }),

    verifyPayment: builder.mutation<
      { order_id: string; order_number: string; status: string },
      VerifyPaymentPayload
    >({
      query: (body) => ({
        url: "/cart/verify-payment",
        method: "POST",
        body,
      }),
      transformResponse: (
        res: ApiEnvelope<{
          order_id: string;
          order_number: string;
          status: string;
        }>
      ) => res.data,
      invalidatesTags: ["Cart", "Orders", "OrderDetail", "AdminOrders"],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemQtyMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useValidateCouponMutation,
  useCheckoutMutation,
  useVerifyPaymentMutation,
} = cartApi;