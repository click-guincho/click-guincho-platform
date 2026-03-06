import React from 'react'
import { clsx } from 'clsx'
import { Loader2 } from 'lucide-react'

// ── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'driver'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
}
export function Button({
  variant = 'primary', size = 'md', loading, icon, children, className, disabled, ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={clsx(
        'flex items-center justify-center gap-2 font-semibold rounded-2xl transition-all active:scale-[.97]',
        {
          'bg-brand text-white hover:bg-brand-dark shadow-sm shadow-brand/30': variant === 'primary',
          'bg-surface-2 text-text border border-border hover:bg-gray-100': variant === 'secondary',
          'text-text-2 hover:bg-gray-100': variant === 'ghost',
          'bg-danger text-white hover:bg-red-700': variant === 'danger',
          'bg-driver text-white hover:bg-blue-700 shadow-sm shadow-driver/30': variant === 'driver',
          'px-3 py-2 text-sm': size === 'sm',
          'px-5 py-3 text-base': size === 'md',
          'px-6 py-4 text-lg w-full': size === 'lg',
          'opacity-60 cursor-not-allowed': disabled || loading,
        },
        className
      )}
    >
      {loading ? <Loader2 size={18} className="animate-spin" /> : icon}
      {children}
    </button>
  )
}

// ── Card ────────────────────────────────────────────────────────────────────
export function Card({ children, className, onClick }: {
  children: React.ReactNode; className?: string; onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'bg-white rounded-2xl border border-border p-4 shadow-sm',
        onClick && 'cursor-pointer hover:shadow-md transition-shadow active:scale-[.99]',
        className
      )}
    >
      {children}
    </div>
  )
}

// ── Badge ───────────────────────────────────────────────────────────────────
type BadgeVariant = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'available' | 'busy'
const BADGE_MAP: Record<BadgeVariant, { label: string; cls: string }> = {
  pending:     { label: 'Aguardando',   cls: 'bg-amber-100 text-amber-700' },
  accepted:    { label: 'Aceito',       cls: 'bg-blue-100 text-blue-700'   },
  in_progress: { label: 'Em andamento', cls: 'bg-brand-light text-brand'   },
  completed:   { label: 'Concluído',    cls: 'bg-green-100 text-success'   },
  cancelled:   { label: 'Cancelado',    cls: 'bg-red-100 text-danger'      },
  available:   { label: 'Disponível',   cls: 'bg-green-100 text-success'   },
  busy:        { label: 'Ocupado',      cls: 'bg-gray-100 text-text-2'     },
}
export function Badge({ status }: { status: BadgeVariant }) {
  const { label, cls } = BADGE_MAP[status]
  return (
    <span className={clsx('text-xs font-semibold px-2.5 py-0.5 rounded-full', cls)}>
      {label}
    </span>
  )
}

// ── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 24, className }: { size?: number; className?: string }) {
  return <Loader2 size={size} className={clsx('animate-spin text-brand', className)} />
}

// ── Screen loader ────────────────────────────────────────────────────────────
export function ScreenLoader({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh gap-3">
      <Spinner size={36} />
      <p className="text-text-2 text-sm">{label}</p>
    </div>
  )
}

// ── Avatar ──────────────────────────────────────────────────────────────────
export function Avatar({ src, name, size = 40 }: { src?: string | null; name?: string | null; size?: number }) {
  if (src) return <img src={src} alt={name ?? ''} width={size} height={size}
                       className="rounded-full object-cover" style={{ width: size, height: size }} />
  const initials = name?.split(' ').map(w => w[0]).slice(0,2).join('') ?? '?'
  return (
    <div className="rounded-full bg-brand-light flex items-center justify-center font-bold text-brand flex-shrink-0"
         style={{ width: size, height: size, fontSize: size * .4 }}>
      {initials}
    </div>
  )
}

// ── Section header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-semibold text-text text-sm uppercase tracking-wide">{title}</h2>
      {action}
    </div>
  )
}
