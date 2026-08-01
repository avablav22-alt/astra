import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '#/lib/utils'

const base =
  'h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/25 disabled:opacity-50'

export function Input({
  className,
  ...props
}: ComponentPropsWithoutRef<'input'>) {
  return <input className={cn(base, className)} {...props} />
}

export function Select({
  className,
  ...props
}: ComponentPropsWithoutRef<'select'>) {
  return (
    <select className={cn(base, 'cursor-pointer pr-8', className)} {...props} />
  )
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-subtle">{hint}</span>}
    </label>
  )
}
