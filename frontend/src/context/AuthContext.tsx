import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getStoredToken, setStoredToken } from '../lib/api'
import { AuthContext, type AuthContextValue, type AuthUser } from './auth-context-def'

type AuthResponse = {
  message?: string
  user: {
    id: number | string
    name: string
    email: string
    created_at?: string
  }
  token: string
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      setLoading(false)
      return
    }

    let isMounted = true

    api.get<{ user: { id: number | string; name: string; email: string; created_at?: string } }>('/user')
      .then(res => {
        if (!isMounted) return
        setUser({
          ...res.user,
          uid: String(res.user.id),
        })
      })
      .catch(() => {
        if (!isMounted) return
        setStoredToken(null)
        setUser(null)
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    displayName: user?.name || user?.email?.split('@')[0] || 'Pengguna',
    login: async (email, password) => {
      const res = await api.post<AuthResponse>('/login', { email, password })
      setStoredToken(res.token)
      setUser({
        ...res.user,
        uid: String(res.user.id),
      })
    },
    register: async (name, email, password) => {
      const res = await api.post<AuthResponse>('/register', { name, email, password })
      setStoredToken(res.token)
      setUser({
        ...res.user,
        uid: String(res.user.id),
      })
    },
    rename: async name => {
      const res = await api.put<{ user: { id: number | string; name: string; email: string; created_at?: string } }>('/user/profile', { name })
      setUser(current => (current ? { ...current, name: res.user.name } : null))
    },
    resetPassword: async (_email: string) => {
      // Endpoint informatif reset password
      await new Promise(resolve => setTimeout(resolve, 600))
    },
    logout: async () => {
      try {
        await api.post('/logout')
      } catch {
        // Abaikan error saat logout gagal di jaringan
      } finally {
        setStoredToken(null)
        setUser(null)
      }
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
