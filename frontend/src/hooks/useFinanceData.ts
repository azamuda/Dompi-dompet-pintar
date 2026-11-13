import { useCallback, useEffect, useState } from 'react'
import { api, extractErrorMessage } from '../lib/api'
import { toDateInput, type Budget, type NewTransaction, type Transaction } from '../lib/finance'

type SyncState = {
  uid: string | null
  transactions: Transaction[]
  budgets: Budget[]
  txReady: boolean
  error: string
}

type ApiTransaction = {
  id: string | number
  type: 'income' | 'expense'
  amount: number
  category: string
  wallet: string
  note: string
  date: string
  created_at?: string
}

type ApiBudget = {
  id: string | number
  category: string
  limit: number
  updated_at?: string
}

/**
 * Mengelola data keuangan (transaksi dan anggaran) pengguna melalui Laravel REST API.
 */
export function useFinanceData(uid: string | undefined) {
  const [state, setState] = useState<SyncState>({
    uid: null,
    transactions: [],
    budgets: [],
    txReady: false,
    error: '',
  })

  const loadData = useCallback(async (targetUid: string) => {
    try {
      const [txRes, budgetRes] = await Promise.all([
        api.get<{ data: ApiTransaction[] }>('/transactions'),
        api.get<{ data: ApiBudget[] }>('/budgets'),
      ])

      const transactions: Transaction[] = txRes.data.map(item => ({
        id: String(item.id),
        type: item.type === 'income' ? 'income' : 'expense',
        amount: Number(item.amount) || 0,
        category: String(item.category ?? 'Lainnya'),
        wallet: String(item.wallet ?? 'Tunai'),
        note: String(item.note ?? ''),
        // Mengonversi YYYY-MM-DD menjadi objek Date lokal tanpa pergeseran zona waktu
        date: item.date ? new Date(item.date + 'T00:00:00') : new Date(),
      }))

      const budgets: Budget[] = budgetRes.data.map(item => ({
        id: String(item.id),
        category: String(item.category),
        limit: Number(item.limit) || 0,
      }))

      setState({
        uid: targetUid,
        transactions,
        budgets,
        txReady: true,
        error: '',
      })
    } catch (error) {
      console.error('Gagal memuat data keuangan.', error)
      setState(current => ({
        ...current,
        uid: targetUid,
        txReady: true,
        error: extractErrorMessage(error),
      }))
    }
  }, [])

  useEffect(() => {
    if (!uid) {
      setState({ uid: null, transactions: [], budgets: [], txReady: false, error: '' })
      return
    }
    loadData(uid)
  }, [uid, loadData])

  const addTransaction = useCallback(
    async (tx: NewTransaction) => {
      if (!uid) throw new Error('Kamu belum masuk.')
      const payload = {
        type: tx.type,
        amount: tx.amount,
        category: tx.category,
        wallet: tx.wallet,
        note: tx.note,
        date: toDateInput(tx.date),
      }
      const res = await api.post<{ message: string; data: ApiTransaction }>('/transactions', payload)
      const createdTx: Transaction = {
        id: String(res.data.id),
        type: res.data.type,
        amount: Number(res.data.amount) || 0,
        category: String(res.data.category),
        wallet: String(res.data.wallet),
        note: String(res.data.note ?? ''),
        date: res.data.date ? new Date(res.data.date + 'T00:00:00') : new Date(),
      }

      setState(current => ({
        ...current,
        transactions: [createdTx, ...current.transactions].sort(
          (a, b) => b.date.getTime() - a.date.getTime()
        ),
      }))
    },
    [uid]
  )

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (!uid) throw new Error('Kamu belum masuk.')
      await api.delete(`/transactions/${id}`)
      setState(current => ({
        ...current,
        transactions: current.transactions.filter(item => item.id !== id),
      }))
    },
    [uid]
  )

  const saveBudget = useCallback(
    async (category: string, limit: number) => {
      if (!uid) throw new Error('Kamu belum masuk.')
      const res = await api.post<{ message: string; data: ApiBudget }>('/budgets', { category, limit })
      const saved: Budget = {
        id: String(res.data.id),
        category: res.data.category,
        limit: Number(res.data.limit) || 0,
      }
      setState(current => {
        const filtered = current.budgets.filter(b => b.category !== category)
        return {
          ...current,
          budgets: [...filtered, saved],
        }
      })
    },
    [uid]
  )

  const deleteBudget = useCallback(
    async (id: string) => {
      if (!uid) throw new Error('Kamu belum masuk.')
      await api.delete(`/budgets/${id}`)
      setState(current => ({
        ...current,
        budgets: current.budgets.filter(b => b.id !== id),
      }))
    },
    [uid]
  )

  const fresh = state.uid === uid
  return {
    transactions: fresh ? state.transactions : [],
    budgets: fresh ? state.budgets : [],
    loading: !fresh || !state.txReady,
    error: fresh ? state.error : '',
    addTransaction,
    deleteTransaction,
    saveBudget,
    deleteBudget,
  }
}
