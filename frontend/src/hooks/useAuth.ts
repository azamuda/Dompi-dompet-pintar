import { useContext } from 'react'
import { AuthContext } from '../context/auth-context-def'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam <AuthProvider>.')
  return context
}
