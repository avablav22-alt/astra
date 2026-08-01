import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '#/lib/utils'

const button = cva('btn', {
  variants: {
    variant: {
      primary: 'btn-primary',
      accent: 'btn-accent',
      soft: 'btn-soft',
      ghost: 'btn-ghost',
    },
    size: {
      sm: 'text-xs px-3 py-1.5 rounded-[0.625rem]',
      md: '',
      lg: 'text-base px-5 py-2.5',
      icon: 'p-2 aspect-square',
    },
  },
  defaultVariants: { variant: 'soft', size: 'md' },
})

interface ButtonProps
  extends ComponentPropsWithoutRef<'button'>,
    VariantProps<typeof button> {}

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonProps) {
  return (
    <button className={cn(button({ variant, size }), className)} {...props} />
  )
}
