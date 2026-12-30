import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") ||
  "https://golang-fashion-backend.onrender.com";

export interface Brand {
  id: string;
  name: string;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: string;
  message: string;
}

export const brandApi = createApi({
  reducerPath: "brandApi",
  tagTypes: ["Brand"],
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
  endpoints: (builder) => ({
    getBrands: builder.query<ApiResponse<Brand[]>, void>({
      query: () => "/products/brand/all",
      providesTags: ["Brand"],
    }),

    createBrand: builder.mutation<ApiResponse<Brand>, { name: string }>({
      query: (body) => ({
        url: "/products/brand/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Brand"],
    }),

    updateBrand: builder.mutation<
      ApiResponse<null>,
      { id: string; name: string }
    >({
      query: ({ id, name }) => ({
        url: `/products/brand/${id}`,
        method: "PUT",
        body: { name },
      }),
      invalidatesTags: ["Brand"],
    }),

    deleteBrand: builder.mutation<ApiResponse<null>, string>({
      query: (id) => ({
        url: `/products/brand/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Brand"],
    }),
  }),
});

export const {
  useGetBrandsQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
} = brandApi;