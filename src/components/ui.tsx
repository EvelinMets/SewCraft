import { useEffect, type ButtonHTMLAttributes, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react'

export function Button({ variant = 'primary', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' | 'danger' }) {
  const v = {
    primary: 'bg-accent text-white hover:bg-accent-dark shadow-soft',
    outline: 'border border-accent text-accent-dark hover:bg-sand',
    ghost: 'text-muted hover:bg-sand',
    danger: 'text-red-700 hover:bg-red-50',
  }[variant]
  return <button {...p} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-50 ${v} ${className}`} />
}

export const Card = ({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) => (
  <div onClick={onClick} className={`bg-white rounded-2xl shadow-soft border border-line/60 ${onClick ? 'cursor-pointer hover:shadow-lift transition' : ''} ${className}`}>{children}</div>
)

export const PageHeader = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
    <div>
      <h1 className="text-4xl md:text-5xl">{title}</h1>
      {subtitle && <p className="text-muted mt-2">{subtitle}</p>}
    </div>
    {action}
  </div>
)

const inputCls = 'w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20'

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">{label}</span>
    {children}
  </label>
)
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${inputCls} ${p.className ?? ''}`} />
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={3} {...p} className={`${inputCls} ${p.className ?? ''}`} />
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`${inputCls} ${p.className ?? ''}`} />

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-start justify-center overflow-y-auto p-4 md:p-10" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`bg-white rounded-3xl shadow-lift w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} p-6 md:p-8`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-ink text-2xl leading-none cursor-pointer" aria-label="Закрыть">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export const Empty = ({ text }: { text: string }) => (
  <div className="text-center text-muted py-16 border-2 border-dashed border-line rounded-2xl">{text}</div>
)

export const ErrorBanner = ({ msg }: { msg: string | null }) =>
  msg ? <div className="mb-4 rounded-xl bg-red-50 text-red-800 text-sm px-4 py-3">{msg}</div> : null

export const confirmDelete = (what: string) => window.confirm(`Удалить «${what}»?`)
