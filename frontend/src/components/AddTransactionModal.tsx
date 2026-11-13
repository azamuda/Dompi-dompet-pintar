import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, WALLETS, categoryMeta, rupiah, toDateInput, type NewTransaction, type TxType } from '../lib/finance'
import { extractErrorMessage } from '../lib/api'
import { cx } from '../lib/utils'
import { Button, Field, Select, Spinner, TextInput } from './ui'

type Props = {
  open: boolean
  initialType?: TxType
  onClose: () => void
  onSave: (tx: NewTransaction) => Promise<void>
}

type Errors = Partial<Record<'amount' | 'note' | 'date', string>>

export default function AddTransactionModal({ open, initialType = 'expense', onClose, onSave }: Props) {
  if (!open) return null
  return <ModalBody initialType={initialType} onClose={onClose} onSave={onSave} />
}

function ModalBody({ initialType, onClose, onSave }: Omit<Props, 'open'> & { initialType: TxType }) {
  const [type, setType] = useState<TxType>(initialType)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<string>(initialType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
  const [wallet, setWallet] = useState<string>(WALLETS[0])
  const [note, setNote] = useState('')
  const [date, setDate] = useState(() => toDateInput(new Date()))
  const [today] = useState(() => toDateInput(new Date()))
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const amountRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    amountRef.current?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const numericAmount = Number(amount.replace(/\D/g, ''))

  const changeType = (next: TxType) => {
    setType(next)
    setCategory(next === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: Errors = {}
    if (!numericAmount) nextErrors.amount = 'Nominal wajib diisi dan lebih dari 0.'
    else if (numericAmount > 999_999_999_999) nextErrors.amount = 'Nominal terlalu besar.'
    if (note.trim().length > 120) nextErrors.note = 'Catatan maksimal 120 karakter.'
    const [year, month, day] = date.split('-').map(Number)
    const parsedDate = year ? new Date(year, month - 1, day, 12) : null
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) nextErrors.date = 'Tanggal tidak valid.'
    else if (parsedDate.getTime() > Date.now() + 86_400_000) nextErrors.date = 'Tanggal tidak boleh di masa depan.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length || !parsedDate) return

    // Gunakan jam saat ini bila transaksi dicatat untuk hari ini agar urutan tetap rapi.
    const now = new Date()
    const finalDate = toDateInput(now) === date ? now : parsedDate
    setSaving(true)
    setServerError('')
    try {
      await onSave({ type, amount: numericAmount, category, wallet, note: note.trim() || category, date: finalDate })
      onClose()
    } catch (error) {
      setServerError(extractErrorMessage(error))
      setSaving(false)
    }
  }

  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-[2px]" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <form noValidate onSubmit={onSubmit} role="dialog" aria-modal="true" aria-labelledby="tx-modal-title"
      className="brutal w-full max-w-lg animate-pop bg-white p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Transaksi baru</p>
          <h2 id="tx-modal-title" className="font-display text-2xl font-bold">Catat {type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup" className="brutal-btn grid h-10 w-10 place-items-center bg-white"><X size={18} /></button>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        {([
          { id: 'expense', label: 'Pengeluaran', icon: ArrowUpRight, active: 'bg-sun' },
          { id: 'income', label: 'Pemasukan', icon: ArrowDownLeft, active: 'bg-mint' },
        ] as const).map(option => <button type="button" key={option.id} onClick={() => changeType(option.id)} aria-pressed={type === option.id}
          className={cx('flex items-center justify-center gap-2 rounded-xl border-2 border-black py-3 text-sm font-bold transition',
            type === option.id ? `${option.active} shadow-[3px_3px_0px_#1e293b]` : 'bg-white text-slate-500 hover:bg-cream')}>
          <option.icon size={17} /> {option.label}
        </button>)}
      </div>

      <div className="grid gap-4">
        <Field label="Nominal" error={errors.amount} hint={numericAmount ? rupiah(numericAmount) : 'Contoh: 25000'}>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-display text-lg font-bold">Rp</span>
            <TextInput ref={amountRef} inputMode="numeric" placeholder="0" className="pl-12 font-display text-2xl font-bold" invalid={!!errors.amount}
              value={numericAmount ? numericAmount.toLocaleString('id-ID') : ''}
              onChange={event => setAmount(event.target.value.replace(/\D/g, '').slice(0, 13))} />
          </div>
        </Field>

        <div>
          <p className="mb-1.5 text-sm font-bold">Kategori</p>
          <div className="flex flex-wrap gap-2">
            {categories.map(item => <button type="button" key={item} onClick={() => setCategory(item)} aria-pressed={category === item}
              className={cx('rounded-full border-2 border-black px-3 py-1.5 text-xs font-bold transition',
                category === item ? 'shadow-[2px_2px_0px_#1e293b]' : 'bg-white hover:bg-cream')}
              style={category === item ? { backgroundColor: categoryMeta(item).color } : undefined}>
              {categoryMeta(item).emoji} {item}
            </button>)}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Dompet">
            <Select value={wallet} onChange={event => setWallet(event.target.value)}>
              {WALLETS.map(item => <option key={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="Tanggal" error={errors.date}>
            <TextInput type="date" value={date} max={today} invalid={!!errors.date} onChange={event => setDate(event.target.value)} />
          </Field>
        </div>

        <Field label="Catatan (opsional)" error={errors.note}>
          <TextInput placeholder={type === 'income' ? 'Contoh: Gaji November' : 'Contoh: Makan siang bareng tim'} maxLength={120}
            value={note} invalid={!!errors.note} onChange={event => setNote(event.target.value)} />
        </Field>

        {serverError && <p role="alert" className="brutal-sm bg-rose px-3 py-2.5 text-sm font-semibold">{serverError}</p>}

        <div className="mt-1 grid grid-cols-[auto_1fr] gap-3">
          <Button type="button" tone="white" onClick={onClose}>Batal</Button>
          <Button type="submit" tone={type === 'income' ? 'mint' : 'sun'} disabled={saving} className="py-3">
            {saving ? <><Spinner /> Menyimpan...</> : 'Simpan Transaksi'}
          </Button>
        </div>
      </div>
    </form>
  </div>
}
