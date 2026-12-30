import { baseApi, type ApiEnvelope } from "./baseApi";

export interface BackendAddress {
  ID: string;
  UserID: string;
  FullName: string;
  Phone: string;
  AltPhone?: string;
  AddressLine1: string;
  AddressLine2?: string;
  Landmark?: string;
  City: string;
  State: string;
  Country: string;
  Pincode: string;
  AddressType: "home" | "work" | "other";
  Latitude?: number | null;
  Longitude?: number | null;
  IsDefault: boolean;
}

export interface UpsertAddressPayload {
  full_name: string;
  phone: string;
  alt_phone?: string;
  address_line1: string;
  address_line2?: string;
  landmark?: string;
  city: string;
  state: string;
  country?: string;
  pincode: string;
  address_type?: "home" | "work" | "other";
  is_default?: boolean;
}

export interface ServiceabilityResponse {
  serviceable: boolean;
  cod_available: boolean;
  estimated_days: string;
  cheapest_rate: number;
  best_courier: string;
  delivery_pincode: string;
}

export const addressApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAddresses: builder.query<BackendAddress[], void>({
      query: () => "/addresses",
      transformResponse: (res: ApiEnvelope<BackendAddress[]>) => res.data ?? [],
      providesTags: ["Address"],
    }),

    createAddress: builder.mutation<BackendAddress, UpsertAddressPayload>({
      query: (body) => ({
        url: "/addresses",
        method: "POST",
        body,
      }),
      transformResponse: (res: ApiEnvelope<BackendAddress>) => res.data,
      invalidatesTags: ["Address"],
    }),

    updateAddress: builder.mutation<
      void,
      { id: string; body: UpsertAddressPayload }
    >({
      query: ({ id, body }) => ({
        url: `/addresses/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Address"],
    }),

    setDefaultAddress: builder.mutation<void, string>({
      query: (id) => ({
        url: `/addresses/${id}/default`,
        method: "PATCH",
      }),
      invalidatesTags: ["Address"],
    }),

    deleteAddress: builder.mutation<void, string>({
      query: (id) => ({
        url: `/addresses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Address"],
    }),

    checkServiceability: builder.query<
      ServiceabilityResponse,
      { pincode: string; state?: string; weight?: number; cod?: boolean }
    >({
      query: ({ pincode, state, weight = 0.3, cod = true }) => {
        const params = new URLSearchParams({
          pincode,
          weight: String(weight),
          cod: String(cod),
        });
        if (state) params.set("state", state);
        return `/shipping/serviceability?${params.toString()}`;
      },
      transformResponse: (res: ApiEnvelope<ServiceabilityResponse>) => res.data,
    }),
  }),
});

export const {
  useGetAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useSetDefaultAddressMutation,
  useDeleteAddressMutation,
  useLazyCheckServiceabilityQuery,
} = addressApi;