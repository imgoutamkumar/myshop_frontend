import { baseApi, buildQuery, type ApiEnvelope } from "./baseApi";

export interface StorefrontProductQuery {
  page?: number;
  limit?: number;
  q?: string;
  brand?: string; // Comma-separated brand names
  category?: string; // Category UUID
  minPrice?: number;
  maxPrice?: number;
  discount?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "oldest";
  inStock?: boolean;
}

export interface StorefrontProductsEnvelope {
  status?: boolean;
  message?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  total: number;
}

export interface CatalogFiltersResponse {
  brands: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string; parent_id?: string | null }>;
  attributes: Array<{
    id: string;
    name: string;
    values?: Array<{ id: string; value: string; meta_info?: string }>;
  }>;
  price_range: { min: number; max: number };
}

export const storefrontApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStoreProducts: builder.query<
      StorefrontProductsEnvelope,
      StorefrontProductQuery | void
    >({
      query: (params) => `/products/all${buildQuery(params)}`,
      transformResponse: (res: StorefrontProductsEnvelope) => ({
        ...res,
        data: Array.isArray(res?.data) ? res.data : [],
        total: Number(res?.total ?? 0),
      }),
      providesTags: ["AdminProducts"],
    }),

    getCatalogFilters: builder.query<CatalogFiltersResponse, void>({
      query: () => "/products/filters",
      transformResponse: (res: ApiEnvelope<CatalogFiltersResponse>) =>
        res.data ?? {
          brands: [],
          categories: [],
          attributes: [],
          price_range: { min: 0, max: 5000 },
        },
      providesTags: ["AdminProducts"],
    }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getNewArrivals: builder.query<any[], number | void>({
      query: (limit) =>
        limit ? `/products/new-arrivals?limit=${limit}` : "/products/new-arrivals",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["AdminProducts"],
    }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getBestSellers: builder.query<any[], number | void>({
      query: (limit) =>
        limit ? `/products/best-sellers?limit=${limit}` : "/products/best-sellers",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformResponse: (res: ApiEnvelope<any[]>) => res.data ?? [],
      providesTags: ["AdminProducts"],
    }),
  }),
});

export const {
  useGetStoreProductsQuery,
  useGetCatalogFiltersQuery,
  useGetNewArrivalsQuery,
  useGetBestSellersQuery,
} = storefrontApi;