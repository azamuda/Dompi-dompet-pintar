import {
  Bell, LogOut, Menu, Search, X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NAV_ITEMS, type Notification, type View } from '../lib/navigation'
import { cx } from '../lib/utils'
import { Avatar, Logo } from './ui'

export type { Notification, View }
export { NAV_ITEMS }

type SidebarProps = {
  view: View
  onNavigate: (view: View) => void
  name: string
  email: string
  avatar: string
  onLogout: () => void
  open: boolean
  onClose: () => void
}

export function Sidebar({ view, onNavigate, name, email, avatar, onLogout, open, onClose }: SidebarProps) {
  return <>
    <div onClick={onClose} className={cx('fixed inset-0 z-30 bg-ink/40 transition lg:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')} />
    <aside className={cx(
      'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r-2 border-black bg-white p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full',
    )}>
      <div className="mb-8 flex items-center justify-between">
        <Logo />
        <button onClick={onClose} className="brutal-btn grid h-9 w-9 place-items-center bg-white lg:hidden" aria-label="Tutup menu"><X size={17} /></button>
      </div>

      <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">Menu</p>
      <nav className="scrollbar-thin -mx-1 flex-1 overflow-y-auto px-1">
        <ul className="grid gap-1.5">
          {NAV_ITEMS.map(item => {
            const active = view === item.id
            return <li key={item.id}>
              <button onClick={() => { onNavigate(item.id); onClose() }} aria-current={active ? 'page' : undefined}
                className={cx('group flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition',
                  active ? `border-black ${item.tone} shadow-[3px_3px_0px_#1e293b]` : 'border-transparent text-slate-600 hover:border-black hover:bg-cream hover:text-ink')}>
                <span className={cx('grid h-8 w-8 place-items-center rounded-lg border-2 border-black transition', active ? 'bg-white' : `${item.tone} group-hover:bg-white`)}>
                  <item.icon size={16} strokeWidth={2.4} />
                </span>
                {item.label}
              </button>
            </li>
          })}
        </ul>
      </nav>

      <div className="brutal mt-5 bg-sun-soft p-3">
        <div className="flex items-center gap-3">
          <Avatar text={avatar} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{name}</p>
            <p className="truncate text-xs font-semibold text-slate-500">{email}</p>
          </div>
        </div>
        <button onClick={onLogout} className="brutal-btn mt-3 flex w-full items-center justify-center gap-2 bg-white py-2 text-xs font-bold hover:bg-rose">
          <LogOut size={14} /> Keluar
        </button>
      </div>
    </aside>
  </>
}

type TopBarProps = {
  greeting: string
  name: string
  avatar: string
  search: string
  onSearch: (value: string) => void
  notifications: Notification[]
  onMenu: () => void
  onProfile: () => void
}

export function TopBar({ greeting, name, avatar, search, onSearch, notifications, onMenu, onProfile }: TopBarProps) {
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(0)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const unread = Math.max(0, notifications.length - seen)

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return <header className="sticky top-0 z-20 border-b-2 border-black bg-cream/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
    <div className="flex items-center gap-3 sm:gap-4">
      <button onClick={onMenu} className="brutal-btn grid h-10 w-10 shrink-0 place-items-center bg-white lg:hidden" aria-label="Buka menu"><Menu size={18} /></button>

      <div className="min-w-0 flex-1 md:flex-none">
        <p className="truncate text-xs font-bold text-slate-500 sm:text-sm">{greeting} 👋</p>
        <h1 className="truncate font-display text-lg font-bold sm:text-xl">Halo, {name.split(/\s+/)[0]}!</h1>
      </div>

      <label className="mx-auto hidden w-full max-w-md items-center gap-2 rounded-xl border-2 border-black bg-white px-3 py-2 shadow-[2px_2px_0px_#1e293b] focus-within:bg-sun-soft md:flex">
        <Search size={17} className="shrink-0 text-slate-500" />
        <input ref={searchRef} value={search} onChange={event => onSearch(event.target.value)} placeholder="Cari transaksi, kategori, dompet..."
          className="w-full min-w-0 bg-transparent text-sm font-medium outline-none placeholder:text-slate-400" aria-label="Cari transaksi" />
        {search
          ? <button onClick={() => onSearch('')} aria-label="Hapus pencarian" className="text-slate-500 hover:text-ink"><X size={15} /></button>
          : <kbd className="rounded-md border-2 border-black/20 px-1.5 text-[10px] font-bold text-slate-500">Ctrl K</kbd>}
      </label>

      <div className="relative" ref={panelRef}>
        <button onClick={() => { setOpen(value => !value); setSeen(notifications.length) }} aria-label="Notifikasi" aria-expanded={open}
          className="brutal-btn relative grid h-10 w-10 place-items-center bg-white">
          <Bell size={18} />
          {unread > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-black bg-rose-deep px-1 text-[10px] font-bold text-white">{unread}</span>}
        </button>
        {open && <div className="brutal absolute right-0 top-12 w-[min(20rem,calc(100vw-2rem))] animate-pop bg-white p-3">
          <p className="mb-2 px-1 font-display text-sm font-bold">Notifikasi</p>
          {notifications.length ? <ul className="grid max-h-80 gap-2 overflow-y-auto">
            {notifications.map(item => <li key={item.id} className={cx('flex gap-3 rounded-xl border-2 border-black p-2.5', item.tone)}>
              <span className="text-lg">{item.emoji}</span>
              <div className="min-w-0"><p className="text-sm font-bold">{item.title}</p><p className="text-xs font-medium text-slate-600">{item.detail}</p></div>
            </li>)}
          </ul> : <p className="px-1 py-4 text-center text-sm font-semibold text-slate-500">Belum ada notifikasi. Semua aman! ✨</p>}
        </div>}
      </div>

      <button onClick={onProfile} className="flex shrink-0 items-center gap-2 rounded-full transition hover:-translate-y-0.5" aria-label="Profil">
        <span className="relative">
          <Avatar text={avatar} className="h-10 w-10 text-sm shadow-[2px_2px_0px_#1e293b]" />
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-black bg-mint-deep" title="Aktif" />
        </span>
      </button>
    </div>

    <label className="mt-3 flex items-center gap-2 rounded-xl border-2 border-black bg-white px-3 py-2 shadow-[2px_2px_0px_#1e293b] md:hidden">
      <Search size={16} className="text-slate-500" />
      <input value={search} onChange={event => onSearch(event.target.value)} placeholder="Cari transaksi..." className="w-full bg-transparent text-sm font-medium outline-none" aria-label="Cari transaksi" />
    </label>
  </header>
}

