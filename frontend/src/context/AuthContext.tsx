import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getStoredToken, onUnauthorized, setStoredToken } from '../lib/api'
import { AuthContext, type AuthContextValue, type AuthUser } from './auth-context-def'

type ApiUser = {
  id: number | string
  name: string
  email: string
  created_at?: string
}

type AuthResponse = {
  message?: string
  user: ApiUser
  token: string
}

const toAuthUser = (user: ApiUser): AuthUser => ({ ...user, uid: String(user.id) })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  // Hanya perlu memuat profil bila ada token tersimpan.
  const [loading, setLoading] = useState(() => getStoredToken() !== null)

  useEffect(() => {
    if (!getStoredToken()) return

    let isMounted = true

    api.get<{ user: ApiUser }>('/user')
      .then(res => {
        if (isMounted) setUser(toAuthUser(res.user))
      })
      .catch(() => {
        if (!isMounted) return
        setStoredToken(null)
        setUser(null)
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  // Bila token kedaluwarsa/dicabut saat aplikasi berjalan, kembalikan pengguna ke halaman masuk.
  useEffect(() => onUnauthorized(() => {
    setStoredToken(null)
    setUser(null)
  }), [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    displayName: user?.name || user?.email?.split('@')[0] || 'Pengguna',
    login: async (email, password) => {
      const res = await api.post<AuthResponse>('/login', { email, password })
      setStoredToken(res.token)
      setUser(toAuthUser(res.user))
    },
    register: async (name, email, password) => {
      const res = await api.post<AuthResponse>('/register', { name, email, password })
      setStoredToken(res.token)
      setUser(toAuthUser(res.user))
    },
    rename: async name => {
      const res = await api.put<{ user: ApiUser }>('/user/profile', { name })
      setUser(current => (current ? { ...current, name: res.user.name } : null))
    },
    resetPassword: async email => {
      const res = await api.post<{ message: string }>('/forgot-password', { email })
      return res.message
    },
    confirmPasswordReset: async (token, email, password) => {
      const res = await api.post<{ message: string }>('/reset-password', {
        token,
        email,
        password,
        password_confirmation: password,
      })
      return res.message
    },
    logout: async () => {
      try {
        await api.post('/logout')
      } catch {
        // Abaikan error jaringan saat logout; sesi lokal tetap dibersihkan.
      } finally {
        setStoredToken(null)
        setUser(null)
      }
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
