import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { categoryMeta, formatDate, rupiah, type Transaction } from '../lib/finance'
import { cx } from '../lib/utils'
import { Button, Spinner } from './ui'

type Props = {
  transactions: Transaction[]
  loading?: boolean
  onDelete?: (id: string) => Promise<void>
  onAdd?: () => void
  emptyText?: string
}

export default function TransactionTable({ transactions, loading, onDelete, onAdd, emptyText = 'Belum ada transaksi. Yuk catat transaksi pertamamu!' }: Props) {
  const [deleting, setDeleting] = useState<string | null>(null)

  const remove = async (tx: Transaction) => {
    const label = tx.note || tx.category
    if (!onDelete || !window.confirm(`Hapus transaksi "${label}" sebesar ${rupiah(tx.amount)}?`)) return
    setDeleting(tx.id)
    try {
      await onDelete(tx.id)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) return <div className="grid place-items-center gap-2 py-12 text-sm font-semibold text-slate-500"><Spinner className="h-6 w-6" />Memuat transaksi...</div>
  if (!transactions.length) return <div className="grid place-items-center gap-3 rounded-2xl border-2 border-dashed border-black/40 bg-cream px-4 py-10 text-center">
    <span className="text-4xl">🪙</span>
    <p className="max-w-xs text-sm font-semibold text-slate-600">{emptyText}</p>
    {onAdd && <Button tone="sun" onClick={onAdd}>+ Catat transaksi</Button>}
  </div>

  return <>
    {/* Desktop: tabel */}
    <div className="hidden overflow-x-auto rounded-xl border-2 border-black md:block">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b-2 border-black bg-sun-soft text-xs uppercase tracking-wider">
          <tr>
            <th className="px-4 py-3 font-bold">Transaksi</th>
            <th className="px-4 py-3 font-bold">Kategori</th>
            <th className="px-4 py-3 font-bold">Dompet</th>
            <th className="px-4 py-3 font-bold">Tanggal</th>
            <th className="px-4 py-3 text-right font-bold">Nominal</th>
            {onDelete && <th className="w-12 px-2 py-3"><span className="sr-only">Aksi</span></th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map(tx => <tr key={tx.id} className="border-b-2 border-black/10 last:border-0 hover:bg-cream">
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-black text-base" style={{ backgroundColor: categoryMeta(tx.category).color }}>{categoryMeta(tx.category).emoji}</span>
                <span className="max-w-[220px] truncate font-bold">{tx.note || tx.category}</span>
              </div>
            </td>
            <td className="px-4 py-3"><span className="rounded-full border-2 border-black bg-white px-2.5 py-0.5 text-xs font-bold">{tx.category}</span></td>
            <td className="px-4 py-3 font-semibold text-slate-600">{tx.wallet}</td>
            <td className="px-4 py-3 font-semibold text-slate-600">{formatDate(tx.date)}</td>
            <td className={cx('whitespace-nowrap px-4 py-3 text-right font-display font-bold', tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600')}>
              {tx.type === 'income' ? '+' : '−'} {rupiah(tx.amount)}
            </td>
            {onDelete && <td className="px-2 py-3 text-center">
              <button onClick={() => remove(tx)} disabled={deleting === tx.id} aria-label={`Hapus ${tx.note || tx.category}`}
                className="grid h-8 w-8 place-items-center rounded-lg border-2 border-transparent text-slate-500 transition hover:border-black hover:bg-rose hover:text-ink">
                {deleting === tx.id ? <Spinner /> : <Trash2 size={15} />}
              </button>
            </td>}
          </tr>)}
        </tbody>
      </table>
    </div>

    {/* Mobile: daftar kartu */}
    <ul className="grid gap-2.5 md:hidden">
      {transactions.map(tx => <li key={tx.id} className="flex items-center gap-3 rounded-xl border-2 border-black bg-white p-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-black text-lg" style={{ backgroundColor: categoryMeta(tx.category).color }}>{categoryMeta(tx.category).emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{tx.note || tx.category}</p>
          <p className="text-xs font-semibold text-slate-500">{tx.category} · {tx.wallet} · {formatDate(tx.date)}</p>
        </div>
        <p className={cx('whitespace-nowrap font-display text-sm font-bold', tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600')}>{tx.type === 'income' ? '+' : '−'}{rupiah(tx.amount)}</p>
        {onDelete && <button onClick={() => remove(tx)} disabled={deleting === tx.id} aria-label={`Hapus ${tx.note || tx.category}`} className="text-slate-400 hover:text-rose-600">
          {deleting === tx.id ? <Spinner /> : <Trash2 size={15} />}
        </button>}
      </li>)}
    </ul>
  </>
}

