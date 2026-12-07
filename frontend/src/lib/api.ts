/**
 * Layanan API terpusat untuk komunikasi React dengan Laravel REST API (Sanctum).
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'dompi_token'

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // Storage access might be restricted in some environments
  }
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

type UnauthorizedListener = () => void
const unauthorizedListeners = new Set<UnauthorizedListener>()

/** Daftarkan callback yang dipanggil ketika API membalas 401 untuk permintaan bertoken. */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener)
  return () => {
    unauthorizedListeners.delete(listener)
  }
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return 'Koneksi ke server backend gagal. Pastikan server Laravel sudah berjalan.'
    }
    if (error.status === 429) {
      return 'Terlalu banyak percobaan. Silakan tunggu sebentar lalu coba lagi.'
    }
    if (error.errors && Object.keys(error.errors).length > 0) {
      const firstField = Object.keys(error.errors)[0]
      const fieldErrors = error.errors[firstField]
      if (fieldErrors && fieldErrors.length > 0) {
        return fieldErrors[0]
      }
    }
    return error.message
  }
  if (error instanceof Error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return 'Koneksi ke server backend gagal. Pastikan server Laravel sudah berjalan.'
    }
    return error.message
  }
  return 'Terjadi kesalahan pada sistem. Silakan coba lagi.'
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(options.headers || {})

  headers.set('Accept', 'application/json')
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const url = `${BASE_URL.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      // Token kedaluwarsa/dicabut: beri tahu AuthProvider agar sesi dibersihkan.
      if (response.status === 401 && token) {
        unauthorizedListeners.forEach(listener => listener())
      }
      const message =
        data?.message ||
        (response.status === 401 ? 'Sesi telah berakhir. Silakan masuk kembali.' : 'Permintaan gagal.')
      throw new ApiError(message, response.status, data?.errors)
    }

    return data as T
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Koneksi ke backend gagal.',
      0
    )
  }
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),
  put: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
}
