import { createContext } from 'react'

export type AuthUser = {
  id: number | string
  uid: string
  name: string
  email: string
  created_at?: string
}

export type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  displayName: string
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  rename: (name: string) => Promise<void>
  /** Meminta tautan reset kata sandi; mengembalikan pesan dari server. */
  resetPassword: (email: string) => Promise<string>
  /** Menyimpan kata sandi baru memakai token dari email; mengembalikan pesan dari server. */
  confirmPasswordReset: (token: string, email: string, password: string) => Promise<string>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
