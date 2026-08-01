import type { LucideIcon } from 'lucide-react'
import { Check, Sparkles } from 'lucide-react'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Card } from '#/components/ui/Card'

export interface FeaturePreview {
  icon: LucideIcon
  title: string
  tagline: string
  phase: number
  bullets: string[]
}

/** Every not-yet-built nav destination renders this — a calm, on-brand preview
 *  of what's coming, so the shell already feels like a whole product. */
export function Placeholder({ feature }: { feature: FeaturePreview }) {
  const { icon: Icon } = feature
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 lg:px-8 lg:py-16">
      <div className="stagger flex flex-col items-center text-center">
        <div className="relative mb-5">
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-xl shadow-primary/25 animate-[float_6s_ease-in-out_infinite]">
            <Icon className="h-7 w-7" strokeWidth={1.9} />
          </div>
        </div>
        <Badge tone="lavender" className="mb-3">
          Arriving in Phase {feature.phase}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight lg:text-3xl text-balance">
          {feature.title}
        </h1>
        <p className="mt-2 max-w-xl text-balance text-muted-foreground">
          {feature.tagline}
        </p>
      </div>

      <Card className="stagger mt-8">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold">What this will do</h2>
        </div>
        <ul className="divide-y divide-border">
          {feature.bullets.map((b) => (
            <li key={b} className="flex items-start gap-3 px-5 py-3 text-sm">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-success-soft text-success-soft-foreground">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="stagger mt-6 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-muted-foreground">
          The app shell, design system, and dashboard are live now. This module
          plugs into the same data layer as it ships.
        </p>
        <Button variant="accent">
          <Sparkles className="h-4 w-4" />
          Ask Astra what's next
        </Button>
      </div>
    </div>
  )
}
