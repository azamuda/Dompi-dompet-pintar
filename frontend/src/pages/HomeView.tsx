import { ArrowDownLeft, ArrowUpRight, Plus, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { useState } from 'react'
import { CashflowChart, CategoryDonut } from '../components/Charts'
import TransactionTable from '../components/TransactionTable'
import { Button, Card, SectionTitle, Spinner } from '../components/ui'
import { categoryMeta, expenseByCategory, isSameMonth, monthlyCashflow, rupiah, sumBy, type Transaction, type TxType } from '../lib/finance'
import { cx } from '../lib/utils'

type Props = {
  transactions: Transaction[]
  loading: boolean
  onAdd: (type?: TxType) => void
  onSeeAll: () => void
  onDelete: (id: string) => Promise<void>
}

function percentChange(current: number, previous: number) {
  if (!previous) return null
  return Math.round((current - previous) / previous * 100)
}

export function SummaryCards({ transactions, loading }: { transactions: Transaction[]; loading: boolean }) {
  const [now] = useState(() => new Date())
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const thisMonthTx = transactions.filter(tx => isSameMonth(tx.date, now))
  const lastMonthTx = transactions.filter(tx => isSameMonth(tx.date, lastMonth))

  const income = sumBy(transactions, 'income')
  const expense = sumBy(transactions, 'expense')
  const balance = income - expense
  const monthIncome = sumBy(thisMonthTx, 'income')
  const monthExpense = sumBy(thisMonthTx, 'expense')
  const incomeChange = percentChange(monthIncome, sumBy(lastMonthTx, 'income'))
  const expenseChange = percentChange(monthExpense, sumBy(lastMonthTx, 'expense'))

  const value = (amount: number) => loading ? <Spinner className="h-6 w-6" /> : rupiah(amount)

  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    <div className="brutal relative overflow-hidden bg-mint p-5 sm:col-span-2 xl:col-span-1">
      <span className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border-2 border-black bg-mint-soft" />
      <span className="pointer-events-none absolute -bottom-10 right-12 h-20 w-20 rounded-full border-2 border-black bg-sun" />
      <div className="relative">
        <div className="flex items-center gap-2 text-sm font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-black bg-white"><Wallet size={17} /></span>Total Saldo</div>
        <p className={cx('mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl', balance < 0 && 'text-rose-700')}>{value(balance)}</p>
        <p className="mt-2 inline-flex rounded-full border-2 border-black bg-white px-2.5 py-0.5 text-xs font-bold">
          Arus bersih bulan ini: {monthIncome - monthExpense >= 0 ? '+' : '−'}{rupiah(Math.abs(monthIncome - monthExpense))}
        </p>
      </div>
    </div>

    <div className="brutal bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-black bg-mint"><ArrowDownLeft size={19} /></span>
        {incomeChange !== null && <span className={cx('inline-flex items-center gap-1 rounded-full border-2 border-black px-2 py-0.5 text-xs font-bold', incomeChange >= 0 ? 'bg-mint-soft' : 'bg-rose')}>
          {incomeChange >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{Math.abs(incomeChange)}%
        </span>}
      </div>
      <p className="mt-4 text-sm font-bold text-slate-500">Total Pemasukan</p>
      <p className="mt-1 font-display text-2xl font-bold text-emerald-700">{value(income)}</p>
      <p className="mt-1 text-xs font-semibold text-slate-500">Bulan ini: {rupiah(monthIncome)}</p>
    </div>

    <div className="brutal bg-sun p-5">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-black bg-white"><ArrowUpRight size={19} /></span>
        {expenseChange !== null && <span className={cx('inline-flex items-center gap-1 rounded-full border-2 border-black px-2 py-0.5 text-xs font-bold', expenseChange <= 0 ? 'bg-mint-soft' : 'bg-rose')}>
          {expenseChange >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{Math.abs(expenseChange)}%
        </span>}
      </div>
      <p className="mt-4 text-sm font-bold text-slate-700">Total Pengeluaran</p>
      <p className="mt-1 font-display text-2xl font-bold text-rose-700">{value(expense)}</p>
      <p className="mt-1 text-xs font-semibold text-slate-700">Bulan ini: {rupiah(monthExpense)}</p>
    </div>
  </div>
}

export function CashflowCard({ transactions, months = 6 }: { transactions: Transaction[]; months?: number }) {
  const data = monthlyCashflow(transactions, months)
  return <Card>
    <SectionTitle eyebrow="Performa keuangan" title="Arus Kas Bulanan" action={<div className="flex flex-wrap justify-end gap-3 text-xs font-bold">
      <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded border-2 border-black bg-[#6ee7b7]" />Pemasukan</span>
      <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded border-2 border-black bg-sun" />Pengeluaran</span>
    </div>} />
    <div className="h-64 sm:h-72"><CashflowChart data={data} /></div>
  </Card>
}

export function CategoryCard({ transactions, title = 'Kategori Pengeluaran' }: { transactions: Transaction[]; title?: string }) {
  const data = expenseByCategory(transactions)
  const total = data.reduce((sum, item) => sum + item.amount, 0)
  return <Card className="flex flex-col">
    <SectionTitle eyebrow="Ke mana uangmu pergi" title={title} />
    {data.length ? <>
      <div className="relative mx-auto h-48 w-48">
        <CategoryDonut data={data} />
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total</p><p className="font-display text-sm font-bold">{rupiah(total)}</p></div>
        </div>
      </div>
      <ul className="mt-5 grid gap-2">
        {data.slice(0, 5).map(item => <li key={item.category} className="flex items-center justify-between gap-2 text-sm">
          <span className="flex min-w-0 items-center gap-2 font-semibold">
            <i className="h-3.5 w-3.5 shrink-0 rounded border-2 border-black" style={{ backgroundColor: categoryMeta(item.category).color }} />
            <span className="truncate">{item.category}</span>
          </span>
          <span className="font-bold">{Math.round(item.amount / total * 100)}%</span>
        </li>)}
      </ul>
    </> : <div className="grid flex-1 place-items-center rounded-xl border-2 border-dashed border-black/30 bg-cream p-6 text-center text-sm font-semibold text-slate-500">
      Belum ada pengeluaran yang tercatat.
    </div>}
  </Card>
}

export default function HomeView({ transactions, loading, onAdd, onSeeAll, onDelete }: Props) {
  const [dateLabel] = useState(() => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))
  return <div className="grid gap-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className="inline-block rounded-full border-2 border-black bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider">{dateLabel}</span>
        <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Ringkasan Keuanganmu</h2>
        <p className="mt-1 text-sm font-medium text-slate-600">Semua data tersinkron otomatis dengan akun cloud-mu.</p>
      </div>
      <div className="flex gap-3">
        <Button tone="white" onClick={() => onAdd('income')}><ArrowDownLeft size={17} /> Pemasukan</Button>
        <Button tone="sun" onClick={() => onAdd('expense')}><Plus size={17} /> Catat Transaksi</Button>
      </div>
    </div>

    <SummaryCards transactions={transactions} loading={loading} />

    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <CashflowCard transactions={transactions} />
      <CategoryCard transactions={transactions} />
    </div>

    <Card>
      <SectionTitle eyebrow="Aktivitas terakhir" title="Transaksi Terbaru" action={transactions.length > 0 &&
        <button onClick={onSeeAll} className="rounded-lg border-2 border-black bg-mint-soft px-3 py-1.5 text-xs font-bold hover:bg-mint">Lihat semua →</button>} />
      <TransactionTable transactions={transactions.slice(0, 6)} loading={loading} onDelete={onDelete} onAdd={() => onAdd()} />
    </Card>
  </div>
}
