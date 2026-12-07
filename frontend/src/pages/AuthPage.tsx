import { ArrowRight, Eye, EyeOff, Lock, Mail, PieChart, ShieldCheck, User, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, Field, Logo, Spinner, TextInput } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { extractErrorMessage } from '../lib/api'
import { cx } from '../lib/utils'

type Mode = 'login' | 'register' | 'reset' | 'newPassword'
type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Membaca token reset kata sandi dari tautan email (`/reset-password?token=...&email=...`). */
function readResetParams(): { token: string; email: string } | null {
  const params = new URLSearchParams(window.location.search)
  const token = params.get('token')
  const email = params.get('email')
  return token && email ? { token, email } : null
}

function validate(mode: Mode, values: { name: string; email: string; password: string; confirm: string }): Errors {
  const errors: Errors = {}
  const needsNewPassword = mode === 'register' || mode === 'newPassword'
  if (mode === 'register') {
    if (!values.name.trim()) errors.name = 'Nama wajib diisi.'
    else if (values.name.trim().length < 2) errors.name = 'Nama minimal 2 karakter.'
    else if (values.name.trim().length > 50) errors.name = 'Nama maksimal 50 karakter.'
  }
  if (!values.email.trim()) errors.email = 'Email wajib diisi.'
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Masukkan alamat email yang valid.'
  if (mode === 'reset') return errors
  if (!values.password) errors.password = 'Kata sandi wajib diisi.'
  else if (needsNewPassword) {
    if (values.password.length < 8) errors.password = 'Kata sandi minimal 8 karakter.'
    else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) errors.password = 'Gunakan kombinasi huruf dan angka.'
  }
  if (needsNewPassword) {
    if (!values.confirm) errors.confirm = 'Ulangi kata sandi.'
    else if (values.confirm !== values.password) errors.confirm = 'Konfirmasi kata sandi tidak cocok.'
  }
  return errors
}

function passwordStrength(password: string) {
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score++
  return score
}

export default function AuthPage() {
  const { login, register, resetPassword, confirmPasswordReset } = useAuth()
  const [resetParams, setResetParams] = useState(readResetParams)
  const [mode, setMode] = useState<Mode>(() => (resetParams ? 'newPassword' : 'login'))
  const [values, setValues] = useState(() => ({ name: '', email: resetParams?.email ?? '', password: '', confirm: '' }))
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [info, setInfo] = useState('')

  const update = (key: keyof typeof values, value: string) => {
    const next = { ...values, [key]: value }
    setValues(next)
    if (touched) setErrors(validate(mode, next))
    setServerError('')
  }

  const switchMode = (next: Mode) => {
    setMode(next)
    setErrors({})
    setTouched(false)
    setServerError('')
    setInfo('')
    setValues(current => ({ ...current, password: '', confirm: '' }))
  }

  /** Hapus token reset dari URL agar tidak terpakai ulang saat halaman dimuat kembali. */
  const clearResetParams = () => {
    setResetParams(null)
    window.history.replaceState(null, '', window.location.pathname.replace(/reset-password\/?$/, ''))
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    const nextErrors = validate(mode, values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSubmitting(true)
    setServerError('')
    setInfo('')
    try {
      const email = values.email.trim()
      if (mode === 'login') await login(email, values.password)
      else if (mode === 'register') await register(values.name.trim(), email, values.password)
      else if (mode === 'reset') setInfo(await resetPassword(email))
      else if (resetParams) {
        const message = await confirmPasswordReset(resetParams.token, email, values.password)
        clearResetParams()
        switchMode('login')
        setInfo(message)
      }
    } catch (error) {
      setServerError(extractErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const strength = passwordStrength(values.password)
  const isNewPassword = mode === 'register' || mode === 'newPassword'
  const titles: Record<Mode, { title: string; subtitle: string; cta: string }> = {
    login: { title: 'Masuk ke Dompet Pintar', subtitle: 'Senang melihatmu lagi! Masuk untuk melihat ringkasan keuanganmu.', cta: 'Masuk' },
    register: { title: 'Buat Akun Dompet Pintar', subtitle: 'Daftar gratis dan mulai catat setiap rupiah dengan rapi.', cta: 'Daftar Sekarang' },
    reset: { title: 'Atur Ulang Kata Sandi', subtitle: 'Masukkan email akunmu, kami akan mengirimkan tautan pemulihan.', cta: 'Kirim Tautan' },
    newPassword: { title: 'Buat Kata Sandi Baru', subtitle: 'Masukkan kata sandi baru untuk akunmu. Semua sesi lama akan dikeluarkan.', cta: 'Simpan Kata Sandi' },
  }

  return <main className="dotted-bg relative grid min-h-screen overflow-hidden lg:grid-cols-[1.05fr_1fr]">
    {/* Ornamen bulatan pastel */}
    <span className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-mint/60 blur-[2px]" />
    <span className="pointer-events-none absolute bottom-10 right-[45%] h-40 w-40 rounded-full bg-sun/70" />
    <span className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-sky/60" />

    {/* Panel ilustrasi (desktop) */}
    <section className="relative hidden flex-col justify-between p-12 lg:flex">
      <Logo size="lg" />
      <div className="relative mx-auto w-full max-w-md">
        <div className="brutal relative z-10 -rotate-2 bg-white p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Total Saldo</p>
          <p className="mt-1 font-display text-4xl font-bold">Rp12.450.000</p>
          <div className="mt-5 flex items-end gap-2">
            {[40, 65, 50, 85, 60, 95, 70].map((height, index) => <span key={index}
              className={cx('w-full rounded-lg border-2 border-black', index === 5 ? 'bg-sun' : 'bg-mint')} style={{ height: `${height}px` }} />)}
          </div>
        </div>
        <div className="brutal absolute -bottom-10 -right-6 z-20 flex rotate-3 items-center gap-3 bg-sun px-4 py-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-black bg-white text-lg">🍜</span>
          <div><p className="text-sm font-bold">Makan siang</p><p className="text-xs font-semibold text-rose-600">- Rp28.500</p></div>
        </div>
        <div className="brutal absolute -left-8 -top-12 z-0 rotate-6 bg-rose px-4 py-3 text-sm font-bold">+ Gaji masuk 💼</div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Wallet, label: 'Semua dompet', tone: 'bg-mint' },
          { icon: PieChart, label: 'Statistik visual', tone: 'bg-sky' },
          { icon: ShieldCheck, label: 'Data terenkripsi', tone: 'bg-sun' },
        ].map(({ icon: Icon, label, tone }) => <div key={label} className="brutal-sm flex items-center gap-2 bg-white p-3 text-xs font-bold">
          <span className={cx('grid h-8 w-8 place-items-center rounded-lg border-2 border-black', tone)}><Icon size={16} /></span>{label}
        </div>)}
      </div>
    </section>

    {/* Formulir */}
    <section className="relative z-10 flex items-center justify-center p-5 sm:p-10">
      <form noValidate onSubmit={onSubmit} className="brutal w-full max-w-md bg-white p-6 sm:p-8">
        <div className="mb-6 lg:hidden"><Logo /></div>

        {(mode === 'login' || mode === 'register') && <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border-2 border-black bg-cream p-1">
          {(['login', 'register'] as const).map(item => <button key={item} type="button" onClick={() => switchMode(item)}
            className={cx('rounded-lg py-2 text-sm font-bold transition', mode === item ? 'border-2 border-black bg-mint shadow-[2px_2px_0px_#1e293b]' : 'border-2 border-transparent text-slate-500 hover:text-ink')}>
            {item === 'login' ? 'Masuk' : 'Daftar'}
          </button>)}
        </div>}

        <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{titles[mode].title}</h1>
        <p className="mb-6 mt-2 text-sm font-medium text-slate-600">{titles[mode].subtitle}</p>

        <div className="grid gap-4">
          {mode === 'register' && <Field label="Nama lengkap" error={errors.name}>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <TextInput className="pl-10" autoComplete="name" placeholder="Nama kamu" value={values.name} invalid={!!errors.name} onChange={event => update('name', event.target.value)} />
            </div>
          </Field>}

          <Field label="Email" error={errors.email}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <TextInput className="pl-10" type="email" autoComplete="email" placeholder="nama@email.com" value={values.email} invalid={!!errors.email}
                disabled={mode === 'newPassword'} onChange={event => update('email', event.target.value)} />
            </div>
          </Field>

          {mode !== 'reset' && <Field label={mode === 'newPassword' ? 'Kata sandi baru' : 'Kata sandi'} error={errors.password} hint={isNewPassword ? 'Minimal 8 karakter, kombinasi huruf dan angka.' : undefined}>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <TextInput className="px-10" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="••••••••" value={values.password} invalid={!!errors.password} onChange={event => update('password', event.target.value)} />
              <button type="button" onClick={() => setShowPassword(value => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-ink"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>}

          {isNewPassword && values.password && <div className="-mt-1 grid grid-cols-4 gap-1.5" aria-label="Kekuatan kata sandi">
            {[0, 1, 2, 3].map(index => <span key={index} className={cx('h-2 rounded-full border-2 border-black',
              index < strength ? (strength <= 1 ? 'bg-rose-deep' : strength <= 2 ? 'bg-sun-deep' : 'bg-mint-deep') : 'bg-white')} />)}
          </div>}

          {isNewPassword && <Field label="Konfirmasi kata sandi" error={errors.confirm}>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <TextInput className="pl-10" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Ulangi kata sandi"
                value={values.confirm} invalid={!!errors.confirm} onChange={event => update('confirm', event.target.value)} />
            </div>
          </Field>}

          {mode === 'login' && <button type="button" onClick={() => switchMode('reset')} className="-mt-1 justify-self-end text-xs font-bold underline decoration-2 underline-offset-4 hover:text-emerald-700">
            Lupa kata sandi?
          </button>}

          {serverError && <p role="alert" className="brutal-sm bg-rose px-3 py-2.5 text-sm font-semibold">{serverError}</p>}
          {info && <p role="status" className="brutal-sm bg-mint-soft px-3 py-2.5 text-sm font-semibold">{info}</p>}

          <Button type="submit" tone={mode === 'register' ? 'sun' : 'mint'} disabled={submitting} className="mt-1 w-full py-3 text-base">
            {submitting ? <><Spinner /> Memproses...</> : <>{titles[mode].cta} <ArrowRight size={18} /></>}
          </Button>
        </div>

        <p className="mt-6 text-center text-sm font-medium text-slate-600">
          {mode === 'login' && <>Belum punya akun? <button type="button" onClick={() => switchMode('register')} className="font-bold text-ink underline decoration-mint-deep decoration-[3px] underline-offset-4">Daftar gratis</button></>}
          {mode === 'register' && <>Sudah punya akun? <button type="button" onClick={() => switchMode('login')} className="font-bold text-ink underline decoration-sun-deep decoration-[3px] underline-offset-4">Masuk di sini</button></>}
          {(mode === 'reset' || mode === 'newPassword') && <button type="button" onClick={() => { clearResetParams(); switchMode('login') }} className="font-bold text-ink underline decoration-mint-deep decoration-[3px] underline-offset-4">← Kembali ke halaman masuk</button>}
        </p>
      </form>
    </section>
  </main>
}

