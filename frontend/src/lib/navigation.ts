import { Home, PieChart, ReceiptText, Settings, Target, Wallet } from 'lucide-react'

export type View = 'home' | 'transactions' | 'wallets' | 'budgets' | 'stats' | 'settings'

export type Notification = {
  id: string
  emoji: string
  title: string
  detail: string
  tone: string
}

export const NAV_ITEMS: Array<{ id: View; label: string; icon: typeof Home; tone: string }> = [
  { id: 'home', label: 'Beranda', icon: Home, tone: 'bg-mint' },
  { id: 'transactions', label: 'Transaksi', icon: ReceiptText, tone: 'bg-sun' },
  { id: 'wallets', label: 'Dompet', icon: Wallet, tone: 'bg-sky' },
  { id: 'budgets', label: 'Anggaran', icon: Target, tone: 'bg-rose' },
  { id: 'stats', label: 'Statistik', icon: PieChart, tone: 'bg-lilac' },
  { id: 'settings', label: 'Pengaturan', icon: Settings, tone: 'bg-mint-soft' },
]
