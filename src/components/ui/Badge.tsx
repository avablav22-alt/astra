import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '#/lib/utils'

const badge = cva('pill', {
  variants: {
    tone: {
      neutral: 'bg-muted text-muted-foreground',
      primary: 'bg-primary-soft text-primary-soft-foreground',
      accent: 'bg-accent-soft text-accent-soft-foreground',
      success: 'bg-success-soft text-success-soft-foreground',
      warning: 'bg-warning-soft text-warning-soft-foreground',
      danger: 'bg-danger-soft text-danger-soft-foreground',
      lavender: 'bg-lavender text-lavender-foreground',
    },
  },
  defaultVariants: { tone: 'neutral' },
})

interface BadgeProps
  extends ComponentPropsWithoutRef<'span'>,
    VariantProps<typeof badge> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badge({ tone }), className)} {...props} />
}
