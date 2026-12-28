import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

const STORAGE_KEYS = {
  TOKEN: 'token',
  ROLE: 'role',
} as const

export interface User {
  id: string
  username: string
  email: string
  role: string
  full_name: string
  gender: string
  created_at: string
  phone?: string
  avatar?: string
}

export interface AuthState {
  token: string | null
  role: string | null
  user: User | null
}

function isValidValue(value: string | null | undefined): value is string {
  return Boolean(
    value && value !== 'undefined' && value !== 'null' && value.trim() !== ''
  )
}

function readStorage(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(key)
    if (!isValidValue(value)) {
      if (value !== null) window.localStorage.removeItem(key)
      return null
    }
    return value
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function removeStorage(key: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore storage access errors
  }
}

const initialState: AuthState = {
  token: readStorage(STORAGE_KEYS.TOKEN),
  role: readStorage(STORAGE_KEYS.ROLE),
  user: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        token: string
        user?: User | null
        role?: string | null
      }>
    ) => {
      const { token, user, role } = action.payload

      if (isValidValue(token)) {
        state.token = token
        writeStorage(STORAGE_KEYS.TOKEN, token)
      }

      if (user !== undefined) {
        state.user = user
      }

      const resolvedRole = role ?? user?.role
      if (isValidValue(resolvedRole)) {
        state.role = resolvedRole
        writeStorage(STORAGE_KEYS.ROLE, resolvedRole)
      }
    },
    setToken: (state, action: PayloadAction<string>) => {
      if (!isValidValue(action.payload)) return
      state.token = action.payload
      writeStorage(STORAGE_KEYS.TOKEN, action.payload)
    },
    setRole: (state, action: PayloadAction<string>) => {
      if (!isValidValue(action.payload)) return
      state.role = action.payload
      writeStorage(STORAGE_KEYS.ROLE, action.payload)
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload
      if (isValidValue(action.payload?.role)) {
        state.role = action.payload.role
        writeStorage(STORAGE_KEYS.ROLE, action.payload.role)
      }
    },
    logout: (state) => {
      state.token = null
      state.role = null
      state.user = null
      removeStorage(STORAGE_KEYS.TOKEN)
      removeStorage(STORAGE_KEYS.ROLE)
    },
  },
})

export const { setCredentials, setToken, setRole, setUser, logout } =
  authSlice.actions

export const selectToken = (state: { auth: AuthState }) => state.auth.token
export const selectRole = (state: { auth: AuthState }) => state.auth.role
export const selectUser = (state: { auth: AuthState }) => state.auth.user
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  Boolean(state.auth.token)

export default authSlice.reducer