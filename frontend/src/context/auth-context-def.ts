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
  resetPassword: (email: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
