import { baseApi, buildQuery, type ApiEnvelope } from "./baseApi";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // --- Orders, Shiprocket Dispatch & Returns ---
    getAdminOrders: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { orders: any[]; total: number; page: number; limit: number },
      { status?: string; q?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/orders/admin/all${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) =>
        res.data ?? { orders: [], total: 0, page: 1, limit: 20 },
      providesTags: ["AdminOrders"],
    }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dispatchOrderPickup: builder.mutation<any, string>({
      query: (orderId) => ({
        url: `/orders/admin/${orderId}/dispatch`,
        method: "POST",
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) => res.data,
      invalidatesTags: ["AdminOrders", "Orders"],
    }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    syncShipmentTracking: builder.mutation<any, string>({
      query: (shipmentId) => ({
        url: `/orders/admin/shipments/${shipmentId}/sync`,
        method: "POST",
      }),
      invalidatesTags: ["AdminOrders", "Orders"],
    }),

    getAdminReturns: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { returns: any[]; total: number; page: number; limit: number },
      { status?: string; q?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/orders/admin/returns${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) =>
        res.data ?? { returns: [], total: 0, page: 1, limit: 25 },
      providesTags: ["AdminReturns"],
    }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    approveReturnPickup: builder.mutation<any, string>({
      query: (returnId) => ({
        url: `/orders/admin/returns/${returnId}/approve`,
        method: "POST",
      }),
      invalidatesTags: ["AdminReturns", "AdminOrders", "Orders"],
    }),

    updateReturnStatus: builder.mutation<
      void,
      {
        returnId: string;
        status:
          | "requested"
          | "pickup_assigned"
          | "qc_pending"
          | "refunded"
          | "rejected"
          | "cancelled";
      }
    >({
      query: ({ returnId, status }) => ({
        url: `/orders/admin/returns/${returnId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["AdminReturns", "AdminOrders", "Orders"],
    }),

    // --- Products & Inventory ---
    getAdminProducts: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { data: any[]; total: number },
      { status?: string; q?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/products/allProducts${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: { data?: any[]; total?: number }) => ({
        data: Array.isArray(res?.data) ? res.data : [],
        total: Number(res?.total ?? 0),
      }),
      providesTags: ["AdminProducts"],
    }),

    getLowStockVariants: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      any[],
      { threshold?: number; limit?: number } | void
    >({
      query: (params) => `/products/low-stock${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["AdminProducts"],
    }),

    updateProductStatus: builder.mutation<void, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/products/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["AdminProducts"],
    }),

    adjustVariantStock: builder.mutation<
      { variant_id: string; stock: number },
      { variantId: string; delta?: number; new_stock?: number }
    >({
      query: ({ variantId, delta, new_stock }) => ({
        url: `/products/variants/${variantId}/stock`,
        method: "PATCH",
        body: { delta, new_stock },
      }),
      transformResponse: (
        res: ApiEnvelope<{ variant_id: string; stock: number }>
      ) => res.data,
      invalidatesTags: ["AdminProducts"],
    }),

    deleteAdminProduct: builder.mutation<void, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AdminProducts"],
    }),

    // --- Customers ---
    getAdminCustomers: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { customers: any[]; total: number; page: number; limit: number },
      { filter?: string; q?: string; page?: number; limit?: number } | void
    >({
      query: (params) => `/admin/customers${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) =>
        res.data ?? { customers: [], total: 0, page: 1, limit: 20 },
      providesTags: ["AdminCustomers"],
    }),

    toggleCustomerBlock: builder.mutation<{ is_blocked: boolean }, string>({
      query: (id) => ({
        url: `/admin/customers/${id}/toggle-block`,
        method: "PATCH",
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<{ is_blocked: boolean }>) => res.data,
      invalidatesTags: ["AdminCustomers"],
    }),

    // --- Warehouses & Stock Transfers ---
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getAdminWarehouses: builder.query<any[], void>({
      query: () => "/admin/warehouses",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["AdminWarehouses"],
    }),

    createAdminWarehouse: builder.mutation<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      any,
      {
        name: string;
        code: string;
        address_line1: string;
        city: string;
        state: string;
        pincode: string;
        contact_phone?: string;
        shiprocket_pickup_location?: string;
        priority?: number;
      }
    >({
      query: (body) => ({
        url: "/admin/warehouses",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AdminWarehouses"],
    }),

    toggleAdminWarehouse: builder.mutation<{ is_active: boolean }, string>({
      query: (id) => ({
        url: `/admin/warehouses/${id}/toggle`,
        method: "PATCH",
      }),
      invalidatesTags: ["AdminWarehouses"],
    }),

    // --- Coupons ---
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getAdminCoupons: builder.query<any[], void>({
      query: () => "/admin/coupons",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["Coupons"],
    }),

    createAdminCoupon: builder.mutation<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      any,
      {
        code: string;
        discount_type: "percent" | "flat";
        discount_percent?: number;
        discount_amount_inr?: number;
        min_order_inr?: number;
        max_discount_inr?: number;
        usage_limit?: number;
        per_user_limit?: number;
        expires_at?: string;
      }
    >({
      query: (body) => ({
        url: "/admin/coupons",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    toggleAdminCoupon: builder.mutation<{ is_active: boolean }, string>({
      query: (id) => ({
        url: `/admin/coupons/${id}/toggle`,
        method: "PATCH",
      }),
      invalidatesTags: ["Coupons"],
    }),

    deleteAdminCoupon: builder.mutation<void, string>({
      query: (id) => ({
        url: `/admin/coupons/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Coupons"],
    }),

    // --- Banners ---
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getAdminBanners: builder.query<any[], void>({
      query: () => "/admin/banners",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["Banners"],
    }),

    createAdminBanner: builder.mutation<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      any,
      {
        name: string;
        type: string;
        is_active?: boolean;
        start_date?: string;
        end_date?: string;
      }
    >({
      query: (body) => ({
        url: "/admin/banners",
        method: "POST",
        body,
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) => res.data,
      invalidatesTags: ["Banners"],
    }),

    uploadBannerImage: builder.mutation<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      any,
      { bannerId: string; formData: FormData }
    >({
      query: ({ bannerId, formData }) => ({
        url: `/admin/banners/${bannerId}/images`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Banners"],
    }),

    reorderBannerImages: builder.mutation<
      void,
      {
        bannerId: string;
        images: Array<{ id: string; sort_order: number }>;
      }
    >({
      query: ({ bannerId, images }) => ({
        url: `/admin/banners/${bannerId}/images/reorder`,
        method: "PATCH",
        body: { images },
      }),
      invalidatesTags: ["Banners"],
    }),

    deleteBannerImage: builder.mutation<void, string>({
      query: (imageId) => ({
        url: `/admin/banners/images/${imageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Banners"],
    }),

    toggleAdminBanner: builder.mutation<{ is_active: boolean }, string>({
      query: (id) => ({
        url: `/admin/banners/${id}/toggle`,
        method: "PATCH",
      }),
      invalidatesTags: ["Banners"],
    }),

    deleteAdminBanner: builder.mutation<void, string>({
      query: (id) => ({
        url: `/admin/banners/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Banners"],
    }),

    // --- Settings, Support, Webhooks & Audit Logs ---
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getAdminSettings: builder.query<any[], void>({
      query: () => "/admin/settings",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["AdminSettings"],
    }),

    upsertAdminSetting: builder.mutation<
      void,
      { key: string; value: unknown; description?: string }
    >({
      query: (body) => ({
        url: "/admin/settings",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["AdminSettings"],
    }),

    getAdminSupportTickets: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      any[],
      { status?: string } | void
    >({
      query: (params) => `/admin/support/tickets${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["AdminSupport"],
    }),

    replySupportTicket: builder.mutation<
      void,
      { ticketId: string; text: string }
    >({
      query: ({ ticketId, text }) => ({
        url: `/admin/support/tickets/${ticketId}/reply`,
        method: "POST",
        body: { text },
      }),
      invalidatesTags: ["AdminSupport"],
    }),

    resolveSupportTicket: builder.mutation<void, string>({
      query: (ticketId) => ({
        url: `/admin/support/tickets/${ticketId}/resolve`,
        method: "PATCH",
      }),
      invalidatesTags: ["AdminSupport"],
    }),

    getAdminWebhooks: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { events: any[]; total: number; page: number; limit: number },
      { provider?: string; status?: string; page?: number } | void
    >({
      query: (params) => `/admin/webhooks${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) => res.data,
      providesTags: ["AdminWebhooks"],
    }),

    retryAdminWebhook: builder.mutation<void, string>({
      query: (id) => ({
        url: `/admin/webhooks/${id}/retry`,
        method: "POST",
      }),
      invalidatesTags: ["AdminWebhooks", "AdminOrders"],
    }),

    getAdminAuditLogs: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { logs: any[]; total: number; page: number; limit: number },
      { entity_type?: string; action?: string; page?: number } | void
    >({
      query: (params) => `/admin/audit-logs${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) => res.data,
      providesTags: ["AdminAuditLogs"],
    }),

    getAdminReviews: builder.query<
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { reviews: any[]; total: number; page: number; limit: number },
      { rating?: number; page?: number } | void
    >({
      query: (params) => `/admin/reviews${buildQuery(params)}`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any>) => res.data,
      providesTags: ["Reviews"],
    }),
  }),
});

export const {
  useGetAdminOrdersQuery,
  useDispatchOrderPickupMutation,
  useSyncShipmentTrackingMutation,
  useGetAdminReturnsQuery,
  useApproveReturnPickupMutation,
  useUpdateReturnStatusMutation,
  useGetAdminProductsQuery,
  useGetLowStockVariantsQuery,
  useUpdateProductStatusMutation,
  useAdjustVariantStockMutation,
  useDeleteAdminProductMutation,
  useGetAdminCustomersQuery,
  useToggleCustomerBlockMutation,
  useGetAdminWarehousesQuery,
  useCreateAdminWarehouseMutation,
  useToggleAdminWarehouseMutation,
  useGetAdminCouponsQuery,
  useCreateAdminCouponMutation,
  useToggleAdminCouponMutation,
  useDeleteAdminCouponMutation,
  useGetAdminBannersQuery,
  useCreateAdminBannerMutation,
  useUploadBannerImageMutation,
  useReorderBannerImagesMutation,
  useDeleteBannerImageMutation,
  useToggleAdminBannerMutation,
  useDeleteAdminBannerMutation,
  useGetAdminSettingsQuery,
  useUpsertAdminSettingMutation,
  useGetAdminSupportTicketsQuery,
  useReplySupportTicketMutation,
  useResolveSupportTicketMutation,
  useGetAdminWebhooksQuery,
  useRetryAdminWebhookMutation,
  useGetAdminAuditLogsQuery,
  useGetAdminReviewsQuery,
} = adminApi;