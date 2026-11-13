export type TxType = 'income' | 'expense'

export type Transaction = {
  id: string
  type: TxType
  amount: number
  category: string
  wallet: string
  note: string
  date: Date
}

export type NewTransaction = Omit<Transaction, 'id'>

export type Budget = {
  id: string
  category: string
  limit: number
}

export const EXPENSE_CATEGORIES = ['Makanan', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Lainnya'] as const
export const INCOME_CATEGORIES = ['Gaji', 'Bonus', 'Usaha', 'Investasi', 'Hadiah', 'Lainnya'] as const
export const WALLETS = ['Tunai', 'BCA', 'Mandiri', 'BRI', 'GoPay', 'OVO', 'DANA'] as const

export const CATEGORY_META: Record<string, { emoji: string; color: string }> = {
  Makanan: { emoji: '🍜', color: '#fbbf24' },
  Transportasi: { emoji: '🛵', color: '#7dd3fc' },
  Belanja: { emoji: '🛍️', color: '#f9a8d4' },
  Tagihan: { emoji: '🧾', color: '#c4b5fd' },
  Hiburan: { emoji: '🎮', color: '#fb923c' },
  Kesehatan: { emoji: '💊', color: '#fca5a5' },
  Pendidikan: { emoji: '📚', color: '#86efac' },
  Gaji: { emoji: '💼', color: '#6ee7b7' },
  Bonus: { emoji: '🎉', color: '#fde047' },
  Usaha: { emoji: '🏪', color: '#5eead4' },
  Investasi: { emoji: '📈', color: '#a5b4fc' },
  Hadiah: { emoji: '🎁', color: '#f0abfc' },
  Lainnya: { emoji: '✨', color: '#cbd5e1' },
}

export const categoryMeta = (category: string) => CATEGORY_META[category] ?? CATEGORY_META.Lainnya

export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)

export const compactRupiah = (value: number) => {
  const abs = Math.abs(value)
  if (abs >= 1_000_000_000) return `Rp${(value / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M`
  if (abs >= 1_000_000) return `Rp${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  if (abs >= 1_000) return `Rp${(value / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`
  return `Rp${value}`
}

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)

export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

export const sumBy = (txs: Transaction[], type: TxType) =>
  txs.reduce((total, tx) => (tx.type === type ? total + tx.amount : total), 0)

export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('') || 'D'

/** Mengubah Date menjadi nilai untuk <input type="date"> (zona waktu lokal). */
export const toDateInput = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

/** Agregasi pemasukan & pengeluaran per bulan untuk N bulan terakhir. */
export function monthlyCashflow(txs: Transaction[], months = 6, now = new Date()) {
  const buckets = Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date),
      income: 0,
      expense: 0,
    }
  })
  const byKey = new Map(buckets.map(bucket => [bucket.key, bucket]))
  for (const tx of txs) {
    const bucket = byKey.get(`${tx.date.getFullYear()}-${tx.date.getMonth()}`)
    if (bucket) bucket[tx.type] += tx.amount
  }
  return buckets
}

/** Total pengeluaran per kategori, diurutkan dari yang terbesar. */
export function expenseByCategory(txs: Transaction[]) {
  const totals = new Map<string, number>()
  for (const tx of txs) {
    if (tx.type === 'expense') totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount)
  }
  return [...totals.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount)
}

