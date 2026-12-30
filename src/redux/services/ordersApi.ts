import { baseApi, buildQuery, type ApiEnvelope } from "./baseApi";

export interface PaginatedOrdersResponse {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    orders: any[];
    total: number;
    page: number;
    limit: number;
}

export interface ProductReviewsResponse {
    summary: {
        average_rating: number;
        total_reviews: number;
        breakdown: Record<number, number>;
    };
    reviews: Array<{
        id: string;
        product_id: string;
        product_name?: string;
        user_id: string;
        user_name: string;
        rating: number;
        title?: string;
        comment: string;
        is_verified_purchase: boolean;
        created_at: string;
    }>;
    page: number;
    limit: number;
}

export interface NotificationsResponse {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    notifications: any[];
    unread_count: number;
}

export const ordersApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // --- Orders & Returns ---
        getMyOrders: builder.query<
            PaginatedOrdersResponse,
            { status?: string; page?: number; limit?: number } | void>({
                query: (params) => `/orders/my${buildQuery(params)}`,
                transformResponse: (res: ApiEnvelope<PaginatedOrdersResponse>) => res.data,
                providesTags: ["Orders"],
            }),

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getOrderDetails: builder.query<any, string>({
            query: (orderId) => `/orders/${orderId}`,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformResponse: (res: ApiEnvelope<any>) => res.data,
            providesTags: (_res, _err, orderId) => [{ type: "OrderDetail", id: orderId }],
        }),

        cancelOrder: builder.mutation<void, { orderId: string; reason?: string }>({
            query: ({ orderId, reason }) => ({
                url: `/orders/${orderId}/cancel`,
                method: "POST",
                body: { reason },
            }),
            invalidatesTags: (_res, _err, { orderId }) => [
                "Orders",
                "AdminOrders",
                { type: "OrderDetail", id: orderId },
            ],
        }),

        requestReturn: builder.mutation<void, { order_id: string; reason: string }>({
            query: (body) => ({
                url: "/orders/returns",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Orders", "AdminOrders"],
        }),

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getOrderInvoice: builder.query<any, { orderId: string; customerGstin?: string }>({
            query: ({ orderId, customerGstin }) =>
                customerGstin
                    ? `/orders/${orderId}/invoice?customer_gstin=${encodeURIComponent(customerGstin)}`
                    : `/orders/${orderId}/invoice`,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformResponse: (res: ApiEnvelope<any>) => res.data,
        }),

        // --- Reviews ---
        getProductReviews: builder.query<
            ProductReviewsResponse,
            { productId: string; page?: number; rating?: number; sort?: string }
        >({
            query: ({ productId, page = 1, rating, sort }) => {
                const qs = new URLSearchParams({ page: String(page) });
                if (rating) qs.set("rating", String(rating));
                if (sort) qs.set("sort", sort);
                return `/reviews/product/${productId}?${qs.toString()}`;
            },
            transformResponse: (res: ApiEnvelope<ProductReviewsResponse>) => res.data,
            providesTags: (_res, _err, { productId }) => [
                { type: "Reviews", id: productId },
            ],
        }),

        getMyReviews: builder.query<ProductReviewsResponse["reviews"], void>({
            query: () => "/reviews/my",
            transformResponse: (res: ApiEnvelope<ProductReviewsResponse["reviews"]>) =>
                res.data ?? [],
            providesTags: ["Reviews"],
        }),

        submitReview: builder.mutation<
            void,
            { product_id: string; rating: number; title?: string; comment: string }
        >({
            query: (body) => ({
                url: "/reviews",
                method: "POST",
                body,
            }),
            invalidatesTags: (_res, _err, { product_id }) => [
                "Reviews",
                { type: "Reviews", id: product_id },
            ],
        }),

        deleteReview: builder.mutation<void, string>({
            query: (reviewId) => ({
                url: `/reviews/${reviewId}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Reviews"],
        }),

        // --- Storefront Banners, Active Coupons & Notifications ---
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getActiveBanners: builder.query<any[], string | void>({
            query: (type) => (type ? `/banners?type=${encodeURIComponent(type)}` : "/banners"),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
            providesTags: ["Banners"],
        }),

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getActiveCoupons: builder.query<any[], void>({
            query: () => "/coupons/active",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
            providesTags: ["Coupons"],
        }),

        getMyNotifications: builder.query<NotificationsResponse, void>({
            query: () => "/notifications",
            transformResponse: (res: ApiEnvelope<NotificationsResponse>) => res.data,
            providesTags: ["Notifications"],
        }),

        markNotificationsRead: builder.mutation<void, string | void>({
            query: (id) => ({
                url: id ? `/notifications/${id}/read` : "/notifications/read-all",
                method: "PATCH",
            }),
            invalidatesTags: ["Notifications"],
        }),

        // Inside ordersApi endpoints:
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getMyReturns: builder.query<any[], void>({
            query: () => "/orders/returns/my",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
            providesTags: ["Orders"],
        }),

        cancelReturn: builder.mutation<void, string>({
            query: (returnId) => ({
                url: `/orders/returns/${returnId}/cancel`,
                method: "POST",
            }),
            invalidatesTags: ["Orders", "AdminOrders"],
        }),

        updateUserProfile: builder.mutation<
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            any,
            { fullname: string; gender?: string }
        >({
            query: (body) => ({
                url: "/users/userprofile",
                method: "PUT",
                body,
            }),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformResponse: (res: ApiEnvelope<any>) => res.data,
        }),
    }),
});

export const {
    useGetMyOrdersQuery,
    useGetOrderDetailsQuery,
    useCancelOrderMutation,
    useRequestReturnMutation,
    useLazyGetOrderInvoiceQuery,
    useGetProductReviewsQuery,
    useGetMyReviewsQuery,
    useSubmitReviewMutation,
    useDeleteReviewMutation,
    useGetActiveBannersQuery,
    useGetActiveCouponsQuery,
    useGetMyNotificationsQuery,
    useMarkNotificationsReadMutation,
    useGetMyReturnsQuery,
    useCancelReturnMutation,
    useUpdateUserProfileMutation,
} = ordersApi;