import { Download, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import TransactionTable from '../components/TransactionTable'
import { Button, Card, Field, SectionTitle, Select, Spinner, TextInput } from '../components/ui'
import {
  EXPENSE_CATEGORIES, WALLETS, categoryMeta, expenseByCategory, formatDate, isSameMonth, rupiah, sumBy, toDateInput,
  type Budget, type Transaction, type TxType,
} from '../lib/finance'
import { extractErrorMessage } from '../lib/api'
import { cx } from '../lib/utils'
import { CashflowCard, CategoryCard, SummaryCards } from './HomeView'

function PageHeader({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">{eyebrow}</p>
      <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
    </div>
    {action}
  </div>
}

/* ----------------------------- Transaksi ----------------------------- */

export function TransactionsView({ transactions, loading, search, onSearch, onAdd, onDelete }: {
  transactions: Transaction[]; loading: boolean; search: string; onSearch: (value: string) => void
  onAdd: (type?: TxType) => void; onDelete: (id: string) => Promise<void>
}) {
  const [typeFilter, setTypeFilter] = useState<'all' | TxType>('all')
  const [walletFilter, setWalletFilter] = useState('Semua')

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return transactions.filter(tx =>
      (typeFilter === 'all' || tx.type === typeFilter) &&
      (walletFilter === 'Semua' || tx.wallet === walletFilter) &&
      (!term || `${tx.note} ${tx.category} ${tx.wallet} ${formatDate(tx.date)}`.toLowerCase().includes(term)))
  }, [transactions, search, typeFilter, walletFilter])

  const exportCsv = () => {
    const rows = [['Tanggal', 'Jenis', 'Catatan', 'Kategori', 'Dompet', 'Nominal'],
      ...filtered.map(tx => [formatDate(tx.date), tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran', tx.note, tx.category, tx.wallet, String(tx.amount)])]
    const csv = rows.map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `dompi-transaksi-${toDateInput(new Date())}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <div className="grid gap-6">
    <PageHeader eyebrow="Riwayat lengkap" title="Transaksi" action={<div className="flex gap-3">
      <Button tone="white" onClick={exportCsv} disabled={!filtered.length}><Download size={16} /> Ekspor CSV</Button>
      <Button tone="sun" onClick={() => onAdd()}><Plus size={17} /> Catat Transaksi</Button>
    </div>} />

    <Card>
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {([['all', 'Semua'], ['income', 'Pemasukan'], ['expense', 'Pengeluaran']] as const).map(([id, label]) =>
            <button key={id} onClick={() => setTypeFilter(id)} aria-pressed={typeFilter === id}
              className={cx('rounded-full border-2 border-black px-4 py-1.5 text-sm font-bold transition',
                typeFilter === id ? (id === 'income' ? 'bg-mint' : id === 'expense' ? 'bg-sun' : 'bg-sky') + ' shadow-[2px_2px_0px_#1e293b]' : 'bg-white hover:bg-cream')}>{label}</button>)}
        </div>
        <div className="flex gap-2">
          <TextInput value={search} onChange={event => onSearch(event.target.value)} placeholder="Cari..." className="sm:w-56" aria-label="Cari transaksi" />
          <Select value={walletFilter} onChange={event => setWalletFilter(event.target.value)} className="w-36" aria-label="Filter dompet">
            {['Semua', ...WALLETS].map(item => <option key={item}>{item}</option>)}
          </Select>
        </div>
      </div>
      <p className="mb-3 text-sm font-semibold text-slate-500">
        {filtered.length} transaksi · Masuk <b className="text-emerald-700">{rupiah(sumBy(filtered, 'income'))}</b> · Keluar <b className="text-rose-700">{rupiah(sumBy(filtered, 'expense'))}</b>
      </p>
      <TransactionTable transactions={filtered} loading={loading} onDelete={onDelete} onAdd={transactions.length ? undefined : () => onAdd()}
        emptyText={transactions.length ? 'Tidak ada transaksi yang cocok dengan pencarian atau filter.' : undefined} />
    </Card>
  </div>
}

/* ------------------------------- Dompet ------------------------------- */

const WALLET_TONES = ['bg-mint', 'bg-sun', 'bg-sky', 'bg-rose', 'bg-lilac', 'bg-mint-soft', 'bg-sun-soft']

export function WalletsView({ transactions, onAdd }: { transactions: Transaction[]; onAdd: (type?: TxType) => void }) {
  const wallets = WALLETS.map((name, index) => {
    const txs = transactions.filter(tx => tx.wallet === name)
    return { name, tone: WALLET_TONES[index % WALLET_TONES.length], count: txs.length, income: sumBy(txs, 'income'), expense: sumBy(txs, 'expense') }
  })
  const used = wallets.filter(wallet => wallet.count > 0)
  const unused = wallets.filter(wallet => wallet.count === 0)

  return <div className="grid gap-6">
    <PageHeader eyebrow="Saldo per sumber dana" title="Dompet" action={<Button tone="sun" onClick={() => onAdd('income')}><Plus size={17} /> Tambah Saldo</Button>} />
    {used.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {used.map(wallet => <div key={wallet.name} className={cx('brutal p-5', wallet.tone)}>
        <div className="flex items-center justify-between">
          <span className="rounded-full border-2 border-black bg-white px-3 py-1 text-sm font-bold">{wallet.name}</span>
          <span className="text-xs font-bold">{wallet.count} transaksi</span>
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-700">Saldo</p>
        <p className="font-display text-3xl font-bold">{rupiah(wallet.income - wallet.expense)}</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold">
          <span className="rounded-lg border-2 border-black bg-white px-2 py-1.5">↓ {rupiah(wallet.income)}</span>
          <span className="rounded-lg border-2 border-black bg-white px-2 py-1.5">↑ {rupiah(wallet.expense)}</span>
        </div>
      </div>)}
    </div> : <Card><p className="py-6 text-center text-sm font-semibold text-slate-500">Belum ada dompet yang dipakai. Catat transaksi untuk melihat saldo per dompet.</p></Card>}
    {unused.length > 0 && <Card>
      <SectionTitle eyebrow="Siap digunakan" title="Dompet lainnya" />
      <div className="flex flex-wrap gap-2">{unused.map(wallet => <span key={wallet.name} className="rounded-full border-2 border-black bg-cream px-3 py-1 text-sm font-bold">{wallet.name} · Rp0</span>)}</div>
    </Card>}
  </div>
}

/* ------------------------------ Anggaran ------------------------------ */

export function BudgetsView({ transactions, budgets, onSave, onDelete }: {
  transactions: Transaction[]; budgets: Budget[]
  onSave: (category: string, limit: number) => Promise<void>; onDelete: (id: string) => Promise<void>
}) {
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0])
  const [limit, setLimit] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [now] = useState(() => new Date())
  const spent = new Map(expenseByCategory(transactions.filter(tx => isSameMonth(tx.date, now))).map(item => [item.category, item.amount]))
  const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(now)
  const numericLimit = Number(limit.replace(/\D/g, ''))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!numericLimit) return setError('Batas anggaran wajib diisi dan lebih dari 0.')
    setSaving(true)
    setError('')
    try {
      await onSave(category, numericLimit)
      setLimit('')
    } catch (reason) {
      setError(extractErrorMessage(reason))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (budget: Budget) => {
    if (!window.confirm(`Hapus anggaran kategori "${budget.category}"?`)) return
    setError('')
    try {
      await onDelete(budget.id)
    } catch (reason) {
      setError(extractErrorMessage(reason))
    }
  }

  const sorted = [...budgets].sort((a, b) => (spent.get(b.category) ?? 0) / b.limit - (spent.get(a.category) ?? 0) / a.limit)

  return <div className="grid gap-6">
    <PageHeader eyebrow={`Periode ${monthLabel}`} title="Anggaran" />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <Card>
        <SectionTitle eyebrow="Batas per kategori" title="Pemakaian Anggaran" />
        {sorted.length ? <ul className="grid gap-4">
          {sorted.map(budget => {
            const used = spent.get(budget.category) ?? 0
            const percent = Math.round(used / budget.limit * 100)
            return <li key={budget.id} className="rounded-xl border-2 border-black p-4">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-black text-lg" style={{ backgroundColor: categoryMeta(budget.category).color }}>{categoryMeta(budget.category).emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{budget.category}</p>
                  <p className="text-xs font-semibold text-slate-500">{rupiah(used)} dari {rupiah(budget.limit)}</p>
                </div>
                <span className={cx('rounded-full border-2 border-black px-2.5 py-0.5 text-xs font-bold', percent >= 100 ? 'bg-rose' : percent >= 80 ? 'bg-sun' : 'bg-mint-soft')}>{percent}%</span>
                <button onClick={() => handleDelete(budget)} aria-label={`Hapus anggaran ${budget.category}`} className="text-slate-400 hover:text-rose-600"><Trash2 size={16} /></button>
              </div>
              <div className="h-4 overflow-hidden rounded-full border-2 border-black bg-cream">
                <div className={cx('h-full border-r-2 border-black transition-all', percent >= 100 ? 'bg-rose-deep' : percent >= 80 ? 'bg-sun-deep' : 'bg-mint-deep')}
                  style={{ width: `${Math.min(percent, 100)}%`, borderRightWidth: percent ? 2 : 0 }} />
              </div>
              {percent >= 80 && <p className={cx('mt-2 text-xs font-bold', percent >= 100 ? 'text-rose-700' : 'text-amber-700')}>
                {percent >= 100 ? `Terlampaui ${rupiah(used - budget.limit)}!` : `Sisa ${rupiah(budget.limit - used)} — hampir habis.`}
              </p>}
            </li>
          })}
        </ul> : <p className="rounded-xl border-2 border-dashed border-black/30 bg-cream p-8 text-center text-sm font-semibold text-slate-500">Belum ada anggaran. Atur batas pengeluaran per kategori di samping.</p>}
      </Card>

      <Card className="h-fit bg-sun-soft">
        <SectionTitle eyebrow="Atur batas" title="Tambah / Ubah Anggaran" />
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field label="Kategori">
            <Select value={category} onChange={event => setCategory(event.target.value)}>
              {EXPENSE_CATEGORIES.map(item => <option key={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="Batas per bulan" error={error} hint={numericLimit ? rupiah(numericLimit) : undefined}>
            <TextInput inputMode="numeric" placeholder="Contoh: 1.500.000" invalid={!!error}
              value={numericLimit ? numericLimit.toLocaleString('id-ID') : ''} onChange={event => setLimit(event.target.value.replace(/\D/g, '').slice(0, 13))} />
          </Field>
          <Button type="submit" tone="mint" disabled={saving}>{saving ? <><Spinner /> Menyimpan...</> : 'Simpan Anggaran'}</Button>
        </form>
      </Card>
    </div>
  </div>
}

/* ------------------------------ Statistik ----------------------------- */

export function StatsView({ transactions, loading }: { transactions: Transaction[]; loading: boolean }) {
  const [now] = useState(() => new Date())
  const monthTx = transactions.filter(tx => isSameMonth(tx.date, now))
  const expenses = transactions.filter(tx => tx.type === 'expense')
  const biggest = expenses.reduce<Transaction | null>((max, tx) => (!max || tx.amount > max.amount ? tx : max), null)
  const income = sumBy(transactions, 'income')
  const savingRate = income ? Math.round((income - sumBy(transactions, 'expense')) / income * 100) : 0
  const activeDays = new Set(expenses.map(tx => tx.date.toDateString())).size
  const dailyAverage = activeDays ? sumBy(transactions, 'expense') / activeDays : 0

  return <div className="grid gap-6">
    <PageHeader eyebrow="Analisis" title="Statistik" />
    <SummaryCards transactions={transactions} loading={loading} />
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        { label: 'Rasio tabungan', value: `${savingRate}%`, note: 'dari total pemasukan', tone: 'bg-sky' },
        { label: 'Rata-rata belanja harian', value: rupiah(Math.round(dailyAverage)), note: `dari ${activeDays} hari aktif`, tone: 'bg-lilac' },
        { label: 'Pengeluaran terbesar', value: biggest ? rupiah(biggest.amount) : '-', note: biggest ? `${biggest.note || biggest.category} · ${formatDate(biggest.date)}` : 'belum ada data', tone: 'bg-rose' },
      ].map(item => <div key={item.label} className={cx('brutal p-5', item.tone)}>
        <p className="text-sm font-bold">{item.label}</p>
        <p className="mt-2 font-display text-2xl font-bold">{item.value}</p>
        <p className="mt-1 truncate text-xs font-semibold text-slate-700">{item.note}</p>
      </div>)}
    </div>
    <CashflowCard transactions={transactions} months={12} />
    <div className="grid gap-6 lg:grid-cols-2">
      <CategoryCard transactions={transactions} title="Semua Waktu" />
      <CategoryCard transactions={monthTx} title="Bulan Ini" />
    </div>
  </div>
}

/* ----------------------------- Pengaturan ----------------------------- */

export function SettingsView({ name, email, createdAt, transactionCount, onRename, onLogout }: {
  name: string; email: string; createdAt?: string; transactionCount: number
  onRename: (name: string) => Promise<void>; onLogout: () => void
}) {
  const [value, setValue] = useState(name)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = value.trim()
    if (trimmed.length < 2 || trimmed.length > 50) return setError('Nama harus 2–50 karakter.')
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await onRename(trimmed)
      setMessage('Profil berhasil diperbarui.')
    } catch (reason) {
      setError(extractErrorMessage(reason))
    } finally {
      setSaving(false)
    }
  }

  return <div className="grid gap-6">
    <PageHeader eyebrow="Akun" title="Pengaturan" />
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle eyebrow="Profil" title="Informasi Akun" />
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field label="Nama tampilan" error={error}>
            <TextInput value={value} onChange={event => setValue(event.target.value)} invalid={!!error} maxLength={50} />
          </Field>
          <Field label="Email"><TextInput value={email} disabled className="bg-cream text-slate-500" /></Field>
          {message && <p role="status" className="brutal-sm bg-mint-soft px-3 py-2 text-sm font-semibold">{message}</p>}
          <Button type="submit" tone="mint" disabled={saving || value.trim() === name}>{saving ? <><Spinner /> Menyimpan...</> : 'Simpan Perubahan'}</Button>
        </form>
      </Card>
      <Card className="bg-sun-soft">
        <SectionTitle eyebrow="Ringkasan" title="Data Kamu" />
        <dl className="grid gap-3 text-sm">
          <div className="flex justify-between rounded-xl border-2 border-black bg-white px-3 py-2.5"><dt className="font-semibold text-slate-600">Total transaksi</dt><dd className="font-bold">{transactionCount}</dd></div>
          <div className="flex justify-between rounded-xl border-2 border-black bg-white px-3 py-2.5"><dt className="font-semibold text-slate-600">Bergabung sejak</dt><dd className="font-bold">{createdAt ?? '-'}</dd></div>
          <div className="flex justify-between rounded-xl border-2 border-black bg-white px-3 py-2.5"><dt className="font-semibold text-slate-600">Penyimpanan</dt><dd className="font-bold">Laravel MySQL 🔒</dd></div>
        </dl>
        <Button tone="rose" onClick={onLogout} className="mt-5 w-full">Keluar dari akun</Button>
      </Card>
    </div>
  </div>
}
