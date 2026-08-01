import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { actions } from '#/data/store'
import { prefsActions, type AiTone, type HelpLevel } from '#/lib/prefs'
import { Button } from '#/components/ui/Button'
import { Input } from '#/components/ui/Input'
import { cn } from '#/lib/utils'

interface DraftClass {
  name: string
  code: string
}

export function Onboarding() {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [school, setSchool] = useState('')
  const [grade, setGrade] = useState('11')
  const [classes, setClasses] = useState<DraftClass[]>([])
  const [className, setClassName] = useState('')
  const [tone, setTone] = useState<AiTone>('calm')
  const [help, setHelp] = useState<HelpLevel>('balanced')

  const steps = ['Welcome', 'You', 'Classes', 'Astra', 'Ready']
  const finish = () => {
    if (name.trim())
      actions.updateStudent({
        name: name.trim(),
        school: school.trim() || 'My School',
        gradeYear: Number(grade),
        gradeLabel: `${grade}th grade`,
        avatarInitials: name
          .trim()
          .split(/\s+/)
          .map((w) => w[0]?.toUpperCase())
          .slice(0, 2)
          .join(''),
      })
    classes.forEach((c, i) =>
      actions.addClass({
        name: c.name,
        code: c.code || c.name.slice(0, 6).toUpperCase(),
        teacher: 'TBD',
        colorIndex: (i % 6) + 1,
        credits: 1,
        isAP: /\bap\b|honors/i.test(c.name),
        trend: 0,
        meetingDays: ['Mon', 'Wed', 'Fri'],
      }),
    )
    prefsActions.set({ aiTone: tone, helpLevel: help })
    prefsActions.completeOnboarding()
  }

  const skip = () => prefsActions.completeOnboarding()
  const next = () => setStep((s) => Math.min(steps.length - 1, s + 1))
  const back = () => setStep((s) => Math.max(0, s - 1))

  const addClass = () => {
    if (!className.trim()) return
    setClasses((c) => [...c, { name: className.trim(), code: '' }])
    setClassName('')
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4 aurora">
      <div className="w-full max-w-md">
        {/* Progress dots */}
        <div className="mb-6 flex items-center justify-center gap-1.5">
          {steps.map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === step ? 'w-6 bg-primary' : i < step ? 'w-1.5 bg-primary/50' : 'w-1.5 bg-border',
              )}
            />
          ))}
        </div>

        <div className="card p-7">
          {step === 0 && (
            <div className="stagger text-center">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-xl shadow-primary/25 animate-[float_6s_ease-in-out_infinite]">
                <Sparkles className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Welcome to Astra</h1>
              <p className="mt-2 text-balance text-muted-foreground">
                Your intelligent second brain for school — it organizes,
                prioritizes, and thinks with you, so you always know exactly what
                to do next.
              </p>
              <Button variant="primary" className="mt-6 w-full" onClick={next}>
                Get started <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="stagger">
              <StepHead icon={GraduationCap} title="Tell us about you" />
              <div className="space-y-3">
                <Input
                  placeholder="Your name"
                  value={name}
                  autoFocus
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  placeholder="School"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                />
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Grade
                  </span>
                  <div className="flex gap-1.5">
                    {['9', '10', '11', '12'].map((g) => (
                      <button
                        key={g}
                        onClick={() => setGrade(g)}
                        className={cn(
                          'flex-1 rounded-lg border py-2 text-sm font-medium transition',
                          grade === g
                            ? 'border-primary bg-primary-soft text-primary-soft-foreground'
                            : 'border-border text-muted-foreground hover:bg-muted',
                        )}
                      >
                        {g}th
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="stagger">
              <StepHead icon={BookOpen} title="Add your classes" />
              <p className="mb-3 text-sm text-muted-foreground">
                Add a few now, or skip — you can import a syllabus later.
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. AP Biology"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addClass()}
                />
                <Button variant="soft" onClick={addClass} disabled={!className.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 space-y-1.5">
                {classes.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="flex-1">{c.name}</span>
                    <button
                      onClick={() => setClasses((cs) => cs.filter((_, j) => j !== i))}
                      aria-label="Remove"
                      className="text-muted-foreground hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="stagger">
              <StepHead icon={Sparkles} title="How should Astra help?" />
              <div className="space-y-4">
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Tone
                  </span>
                  <Choice
                    value={tone}
                    options={[
                      ['calm', 'Calm & steady'],
                      ['encouraging', 'Warm & encouraging'],
                      ['direct', 'Direct & efficient'],
                    ]}
                    onChange={setTone}
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    How much help do you want?
                  </span>
                  <Choice
                    value={help}
                    options={[
                      ['lots', 'A lot — guide me closely'],
                      ['balanced', 'Balanced'],
                      ['minimal', 'Minimal — just the essentials'],
                    ]}
                    onChange={setHelp}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="stagger text-center">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-success text-success-foreground shadow-xl shadow-success/25">
                <Check className="h-8 w-8" strokeWidth={2.5} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">You're all set</h1>
              <p className="mt-2 text-balance text-muted-foreground">
                {name ? `${name.split(' ')[0]}, your` : 'Your'} dashboard is
                ready and already knows what matters most today.
              </p>
              <Button variant="primary" className="mt-6 w-full" onClick={finish}>
                Enter Astra <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Nav */}
          {step > 0 && step < 4 && (
            <div className="mt-6 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={back}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button variant="primary" className="ml-auto" onClick={next}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {step < 4 && (
          <button
            onClick={skip}
            className="mx-auto mt-4 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" /> Skip setup
          </button>
        )}
      </div>
    </div>
  )
}

function StepHead({ icon: Icon, title }: { icon: typeof BookOpen; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="text-lg font-bold">{title}</h2>
    </div>
  )
}

function Choice<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: [T, string][]
  onChange: (v: T) => void
}) {
  return (
    <div className="space-y-1.5">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={cn(
            'flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition',
            value === v
              ? 'border-primary bg-primary-soft/50'
              : 'border-border hover:bg-muted',
          )}
        >
          <span
            className={cn(
              'grid h-4 w-4 place-items-center rounded-full border-2',
              value === v ? 'border-primary' : 'border-border',
            )}
          >
            {value === v && <span className="h-2 w-2 rounded-full bg-primary" />}
          </span>
          {label}
        </button>
      ))}
    </div>
  )
}
