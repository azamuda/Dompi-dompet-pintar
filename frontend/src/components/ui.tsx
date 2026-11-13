import type { ButtonHTMLAttributes, ComponentProps, ReactNode, SelectHTMLAttributes } from 'react'
import { cx } from '../lib/utils'

type Tone = 'mint' | 'sun' | 'white' | 'rose' | 'sky' | 'ink'
const toneClass: Record<Tone, string> = {
  mint: 'bg-mint hover:bg-mint-deep/70',
  sun: 'bg-sun hover:bg-sun-deep/70',
  white: 'bg-white hover:bg-sun-soft',
  rose: 'bg-rose hover:bg-rose-deep/50',
  sky: 'bg-sky hover:bg-sky/70',
  ink: 'bg-ink text-white hover:bg-black',
}

export function Button({ tone = 'mint', className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button
    {...props}
    className={cx('brutal-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold', toneClass[tone], className)}
  >{children}</button>
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('brutal bg-white p-5', className)}>{children}</section>
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return <div className="mb-4 flex items-start justify-between gap-3">
    <div>
      {eyebrow && <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">{eyebrow}</p>}
      <h3 className="font-display text-lg font-bold leading-tight">{title}</h3>
    </div>
    {action}
  </div>
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-sm font-bold">
    <span>{label}</span>
    {children}
    {error ? <span className="text-xs font-semibold text-rose-600" role="alert">{error}</span>
      : hint ? <span className="text-xs font-medium text-slate-500">{hint}</span> : null}
  </label>
}

const inputBase = 'w-full rounded-xl border-2 border-black bg-white px-3.5 py-2.5 text-sm font-medium text-ink placeholder:text-slate-400 shadow-[2px_2px_0px_#1e293b] outline-none transition focus:bg-sun-soft focus:shadow-[3px_3px_0px_#1e293b]'

export function TextInput({ invalid, className, ...props }: ComponentProps<'input'> & { invalid?: boolean }) {
  return <input {...props} aria-invalid={invalid || undefined} className={cx(inputBase, invalid && 'border-rose-600 bg-rose/30', className)} />
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(inputBase, 'appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9', className)}
    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231e293b' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
  >{children}</select>
}

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return <div className="flex items-center gap-2.5">
    <span className={cx('brutal-sm grid place-items-center bg-sun font-display font-bold', size === 'lg' ? 'h-12 w-12 text-2xl' : 'h-10 w-10 text-xl')}>D</span>
    <span className="leading-none">
      <span className={cx('block font-display font-bold tracking-tight', size === 'lg' ? 'text-2xl' : 'text-xl')}>dompi</span>
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Dompet Pintar</span>
    </span>
  </div>
}

export function Spinner({ className }: { className?: string }) {
  return <span className={cx('inline-block h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent', className)} aria-hidden />
}

export function Avatar({ text, className }: { text: string; className?: string }) {
  return <span className={cx('grid shrink-0 place-items-center rounded-full border-2 border-black bg-rose font-display font-bold', className ?? 'h-10 w-10 text-sm')}>{text}</span>
}
