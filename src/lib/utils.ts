import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: Array<ClassValue>) {
  return twMerge(clsx(inputs))
}

/** The subject accent color for a class, 1–6 → --chart-N.
 *  Uses the raw `:root` tokens (not the `--color-chart-*` theme names, which
 *  Tailwind's `@theme inline` tree-shakes and may not emit for inline styles). */
export function colorVar(index: number): string {
  return `var(--chart-${((index - 1) % 6) + 1})`
}

/** A translucent tint of a subject color, for chips and backgrounds. */
export function colorTint(index: number, pct = 16): string {
  return `color-mix(in oklch, ${colorVar(index)} ${pct}%, transparent)`
}

