import { baseApi, type ApiEnvelope } from "./baseApi";

export interface BackendWishlistItem {
  id: string;
  variant_id: string;
  product_id: string;
  product_name: string;
  brand_name: string;
  sku: string;
  image_url: string;
  attributes?: Record<string, string>;
  price: number;
  discount_percent: number;
  final_price: number;
  stock: number;
  in_stock: boolean;
  added_at: string;
}

export interface BackendWishlistResponse {
  wishlist_id?: string;
  name: string;
  total: number;
  items: BackendWishlistItem[];
}

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query<BackendWishlistResponse, void>({
      query: () => "/wishlist",
      transformResponse: (res: ApiEnvelope<BackendWishlistResponse>) =>
        res.data,
      providesTags: ["Wishlist"],
    }),

    toggleWishlist: builder.mutation<{ wishlisted: boolean }, string>({
      query: (variantId) => ({
        url: "/wishlist/toggle",
        method: "POST",
        body: { variant_id: variantId },
      }),
      transformResponse: (res: ApiEnvelope<{ wishlisted: boolean }>) =>
        res.data,
      invalidatesTags: ["Wishlist"],
    }),

    removeWishlistItem: builder.mutation<void, string>({
      query: (variantId) => ({
        url: `/wishlist/${variantId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),

    moveWishlistToCart: builder.mutation<
      void,
      { variant_id: string; quantity?: number }
    >({
      query: (body) => ({
        url: "/wishlist/move-to-cart",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Wishlist", "Cart"],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useToggleWishlistMutation,
  useRemoveWishlistItemMutation,
  useMoveWishlistToCartMutation,
} = wishlistApi;