import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
  type FetchBaseQueryMeta,
} from '@reduxjs/toolkit/query/react'
import {
  logout as logoutAction,
  setCredentials,
  setUser,
  type AuthState,
  type User,
} from '@/redux/slices/authSlice'

const API_BASE_URL = 'https://golang-fashion-backend.onrender.com'

export type ApiResponse<T = unknown> = {
  status: string
  message: string
  data: T
}

export type UserProfileData = User

export type LoginRequest = {
  email: string
  password: string
}

export type LoginData = {
  token: string
  user: User
}

export type LoginResponse = ApiResponse<LoginData>

export type RegisterRequest = {
  username: string
  fullname: string // Change to `fullname` only if your Go struct expects `json:"fullname"`
  email: string
  password: string
  gender?: string
}

function unwrapUser(
  response: UserProfileData | ApiResponse<UserProfileData>
): UserProfileData {
  if ('data' in response && response.data && typeof response.data === 'object') {
    return response.data
  }
  return response as UserProfileData
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as { auth: AuthState }).auth.token

    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }

    headers.set('accept', 'application/json')
    return headers
  },
})

const AUTH_PUBLIC_ROUTES = ['/users/login', '/users/register']

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  object,
  FetchBaseQueryMeta
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)

  if (result.error?.status === 401) {
    const url = typeof args === 'string' ? args : args.url
    const isPublicAuthRoute = AUTH_PUBLIC_ROUTES.some((route) =>
      url.startsWith(route)
    )

    if (!isPublicAuthRoute) {
      api.dispatch(logoutAction())
      api.dispatch(authApi.util.resetApiState())
    }
  }

  return result
}

export const authApi = createApi({
  reducerPath: 'authApi',
  tagTypes: ['User'],
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    register: builder.mutation<ApiResponse<User | null>, RegisterRequest>({
      query: (credentials) => ({
        url: '/users/register',
        method: 'POST',
        body: credentials,
      }),
    }),

    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/users/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data: response } = await queryFulfilled
          const { token, user } = response.data

          dispatch(
            setCredentials({
              token,
              user,
            })
          )
        } catch {
          // Handled by component error state
        }
      },
    }),

    verifyEmailOtp: builder.mutation<
      { message: string; email_verified?: boolean },
      { email: string; otp: string }>({
        query: (body) => ({
          url: "/auth/verify-email-otp",
          method: "POST",
          body,
        }),
      }),

    resendEmailOtp: builder.mutation<{ message: string }, { email: string }>({
      query: (body) => ({
        url: "/auth/resend-email-otp",
        method: "POST",
        body,
      }),
    }),

    sendPhoneOtp: builder.mutation<{ message: string }, { phone: string }>({
      query: (body) => ({
        url: "/auth/send-phone-otp",
        method: "POST",
        body,
      }),
    }),

    verifyPhoneOtp: builder.mutation<
      { message: string; phone_verified?: boolean },
      { phone: string; otp: string }
    >({
      query: (body) => ({
        url: "/auth/verify-phone-otp",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User"],
    }),

    forgotPassword: builder.mutation<{ message: string }, { email: string }>({
      query: (body) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body,
      }),
    }),

    resetPassword: builder.mutation<
      { message: string },
      { email: string; otp: string; new_password: string }
    >({
      query: (body) => ({
        url: "/auth/reset-password",
        method: "POST",
        body,
      }),
    }),

    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/logout',
        method: 'POST',
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
        } finally {
          dispatch(logoutAction())
          dispatch(authApi.util.resetApiState())
        }
      },
    }),

    getUser: builder.query<UserProfileData, string>({
      query: (id) => `/users/${id}`,
      transformResponse: unwrapUser,
      providesTags: (_result, _error, id) => [{ type: 'User', id }, 'User'],
    }),

    getUserProfile: builder.query<UserProfileData, void>({
      query: () => '/users/userprofile',
      transformResponse: unwrapUser,
      providesTags: ['User'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setUser(data))
        } catch {
          // Handled by component error state
        }
      },
    }),
  }),
})

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetUserQuery,
  useLazyGetUserQuery,
  useGetUserProfileQuery,
  useLazyGetUserProfileQuery,
  useVerifyEmailOtpMutation,
  useResendEmailOtpMutation,
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi