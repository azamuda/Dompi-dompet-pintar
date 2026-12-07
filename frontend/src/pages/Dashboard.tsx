import { useCallback, useMemo, useState } from 'react'
import AddTransactionModal from '../components/AddTransactionModal'
import { NAV_ITEMS, Sidebar, TopBar, type Notification, type View } from '../components/Layout'
import { useAuth } from '../hooks/useAuth'
import { useFinanceData } from '../hooks/useFinanceData'
import { expenseByCategory, initials, isSameMonth, rupiah, sumBy, type NewTransaction, type TxType } from '../lib/finance'
import HomeView from './HomeView'
import { BudgetsView, SettingsView, StatsView, TransactionsView, WalletsView } from './OtherViews'

function greetingFor(hour: number) {
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 19) return 'Selamat sore'
  return 'Selamat malam'
}

export default function Dashboard() {
  const { user, displayName, logout, rename } = useAuth()
  const { transactions, budgets, loading, error, addTransaction, deleteTransaction, saveBudget, deleteBudget } = useFinanceData(user?.uid)
  const [view, setView] = useState<View>('home')
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState<{ open: boolean; type: TxType }>({ open: false, type: 'expense' })
  const [toast, setToast] = useState('')

  const avatar = initials(displayName)
  const [greeting] = useState(() => greetingFor(new Date().getHours()))
  const [now] = useState(() => new Date())

  const showToast = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(current => (current === message ? '' : current)), 3200)
  }, [])

  const openModal = useCallback((type: TxType = 'expense') => setModal({ open: true, type }), [])
  const closeModal = useCallback(() => setModal(current => ({ ...current, open: false })), [])

  const saveTransaction = useCallback(async (tx: NewTransaction) => {
    await addTransaction(tx)
    showToast(`${tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} ${rupiah(tx.amount)} tersimpan ✅`)
  }, [addTransaction, showToast])

  const removeTransaction = useCallback(async (id: string) => {
    try {
      await deleteTransaction(id)
      showToast('Transaksi dihapus.')
    } catch (reason) {
      console.error(reason)
      showToast('Gagal menghapus transaksi.')
    }
  }, [deleteTransaction, showToast])

  const handleSearch = (value: string) => {
    setSearch(value)
    if (value.trim() && view !== 'transactions') setView('transactions')
  }

  const handleLogout = async () => {
    if (window.confirm('Keluar dari Dompet Pintar?')) await logout()
  }

  // Notifikasi dihitung dari data cloud: anggaran yang hampir/telah habis & transaksi terbaru.
  const notifications = useMemo<Notification[]>(() => {
    const monthTx = transactions.filter(tx => isSameMonth(tx.date, now))
    const spent = new Map(expenseByCategory(monthTx).map(item => [item.category, item.amount]))
    const list: Notification[] = []
    for (const budget of budgets) {
      const used = spent.get(budget.category) ?? 0
      const percent = used / budget.limit * 100
      if (percent >= 100) list.push({ id: `b-${budget.id}`, emoji: '🚨', title: `Anggaran ${budget.category} terlampaui`, detail: `${rupiah(used)} dari ${rupiah(budget.limit)}`, tone: 'bg-rose' })
      else if (percent >= 80) list.push({ id: `b-${budget.id}`, emoji: '⚠️', title: `Anggaran ${budget.category} hampir habis`, detail: `Terpakai ${Math.round(percent)}%`, tone: 'bg-sun-soft' })
    }
    const monthExpense = sumBy(monthTx, 'expense')
    const monthIncome = sumBy(monthTx, 'income')
    if (monthIncome && monthExpense > monthIncome) list.push({ id: 'over', emoji: '📉', title: 'Pengeluaran melebihi pemasukan', detail: `Bulan ini selisih ${rupiah(monthExpense - monthIncome)}`, tone: 'bg-rose' })
    for (const tx of transactions.slice(0, 3)) {
      list.push({ id: `t-${tx.id}`, emoji: tx.type === 'income' ? '💰' : '🧾', title: tx.note || tx.category, detail: `${tx.type === 'income' ? '+' : '−'}${rupiah(tx.amount)} · ${tx.wallet}`, tone: 'bg-white' })
    }
    return list
  }, [transactions, budgets, now])

  const createdAt = user?.created_at
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(user.created_at))
    : undefined

  return <div className="dotted-bg flex min-h-screen">
    <Sidebar view={view} onNavigate={setView} name={displayName} email={user?.email ?? ''} avatar={avatar}
      onLogout={handleLogout} open={menuOpen} onClose={() => setMenuOpen(false)} />

    <div className="flex min-w-0 flex-1 flex-col">
      <TopBar greeting={greeting} name={displayName} avatar={avatar} search={search} onSearch={handleSearch}
        notifications={notifications} onMenu={() => setMenuOpen(true)} onProfile={() => setView('settings')} />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-10">
        {error && <p role="alert" className="brutal mb-6 bg-rose px-4 py-3 text-sm font-semibold">⚠️ {error}</p>}
        {view === 'home' && <HomeView transactions={transactions} loading={loading} onAdd={openModal} onSeeAll={() => setView('transactions')} onDelete={removeTransaction} />}
        {view === 'transactions' && <TransactionsView transactions={transactions} loading={loading} search={search} onSearch={setSearch} onAdd={openModal} onDelete={removeTransaction} />}
        {view === 'wallets' && <WalletsView transactions={transactions} onAdd={openModal} />}
        {view === 'budgets' && <BudgetsView transactions={transactions} budgets={budgets} onSave={saveBudget} onDelete={deleteBudget} />}
        {view === 'stats' && <StatsView transactions={transactions} loading={loading} />}
        {view === 'settings' && <SettingsView name={displayName} email={user?.email ?? ''} createdAt={createdAt} transactionCount={transactions.length} onRename={rename} onLogout={handleLogout} />}
      </main>
    </div>

    {/* Navigasi bawah (mobile) */}
    <nav className="fixed inset-x-3 bottom-3 z-20 grid grid-cols-5 items-center rounded-2xl border-2 border-black bg-white p-1.5 shadow-[4px_4px_0px_#1e293b] lg:hidden">
      {[NAV_ITEMS[0], NAV_ITEMS[1], null, NAV_ITEMS[4], NAV_ITEMS[3]].map((item, index) => item
        ? <button key={item.id} onClick={() => setView(item.id)} aria-current={view === item.id ? 'page' : undefined}
          className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold ${view === item.id ? item.tone + ' border-2 border-black' : 'border-2 border-transparent text-slate-500'}`}>
          <item.icon size={18} />{item.label}
        </button>
        : <button key={`add-${index}`} onClick={() => openModal()} aria-label="Catat transaksi"
          className="brutal-btn mx-auto -mt-7 grid h-14 w-14 place-items-center bg-sun text-2xl font-bold">+</button>)}
    </nav>

    <AddTransactionModal open={modal.open} initialType={modal.type} onClose={closeModal} onSave={saveTransaction} />

    {toast && <div role="status" className="brutal fixed bottom-24 right-4 z-[60] animate-pop bg-mint px-4 py-3 text-sm font-bold lg:bottom-6 lg:right-6">{toast}</div>}
  </div>
}
