import { lazy, Suspense } from 'react'
import { Spinner } from './components/ui'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import AuthPage from './pages/AuthPage'

// Dashboard (beserta Chart.js) dimuat terpisah agar halaman login lebih ringan.
const Dashboard = lazy(() => import('./pages/Dashboard'))

function Loading() {
  return (
    <main className="dotted-bg grid min-h-screen place-items-center">
      <div className="brutal flex items-center gap-3 bg-white px-5 py-4 font-bold">
        <Spinner className="h-5 w-5" /> Menyiapkan Dompet Pintar...
      </div>
    </main>
  )
}

function Gate() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  return user ? (
    <Suspense fallback={<Loading />}>
      <Dashboard key={user.uid} />
    </Suspense>
  ) : (
    <AuthPage />
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}
