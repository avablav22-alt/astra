import { cn } from '#/lib/utils'
import type { ComponentPropsWithoutRef } from 'react'

interface CardProps extends ComponentPropsWithoutRef<'div'> {
  hover?: boolean
  as?: 'div' | 'section' | 'article'
}

export function Card({ className, hover, as = 'div', ...props }: CardProps) {
  const Comp = as
  return (
    <Comp
      className={cn('card', hover && 'card-hover', className)}
      {...props}
    />
  )
}

export function CardHeader({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-3 px-5 pt-5',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<'h3'>) {
  return (
    <h3
      className={cn('text-sm font-semibold tracking-tight', className)}
      {...props}
    />
  )
}

export function CardBody({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('p-5', className)} {...props} />
}
