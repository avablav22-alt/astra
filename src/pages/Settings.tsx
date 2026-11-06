import {
  Accessibility,
  Bot,
  Check,
  CreditCard,
  Cloud,
  Database,
  Link2,
  LogOut,
  Moon,
  Palette,
  Settings as SettingsIcon,
  Sun,
  User,
} from 'lucide-react'
import { actions, loadDemo, startFresh, useData } from '#/data/store'
import { cloudEnabled } from '#/data/supabase'
import { useAuth, signOut } from '#/auth/authStore'
import {
  FEATURES,
  hasFeature,
  prefsActions,
  usePrefs,
  type AiTone,
  type HelpLevel,
} from '#/lib/prefs'
import { useTheme } from '#/lib/theme'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Input } from '#/components/ui/Input'
import { cn } from '#/lib/utils'

export function Settings() {
  const { student } = useData()
  const prefs = usePrefs()
  const { theme, toggle } = useTheme()
  const { session } = useAuth()

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 lg:px-8 lg:py-8">
      <header>
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <SettingsIcon className="h-4 w-4" /> Settings
        </div>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight">Preferences</h1>
      </header>

      {/* Profile */}
      <Section icon={User} title="Profile">
        <div className="grid grid-cols-2 gap-3">
          <Labeled label="Name">
            <Input
              defaultValue={student.name}
              onBlur={(e) => actions.updateStudent({ name: e.target.value })}
            />
          </Labeled>
          <Labeled label="School">
            <Input
              defaultValue={student.school}
              onBlur={(e) => actions.updateStudent({ school: e.target.value })}
            />
          </Labeled>
        </div>
        <Labeled label="Grade year">
          <Input
            type="number"
            min={9}
            max={16}
            defaultValue={student.gradeYear}
            onBlur={(e) =>
              actions.updateStudent({
                gradeYear: Number(e.target.value),
                gradeLabel: `${e.target.value}th grade`,
              })
            }
          />
        </Labeled>
      </Section>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance">
        <Row
          title="Theme"
          desc="Switch between light and dark mode."
          control={
            <Button variant="soft" size="sm" onClick={toggle}>
              {theme === 'dark' ? (
                <>
                  <Moon className="h-3.5 w-3.5" /> Dark
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" /> Light
                </>
              )}
            </Button>
          }
        />
      </Section>

      {/* AI */}
      <Section icon={Bot} title="AI mentor">
        <Labeled label="Tone">
          <Segmented<AiTone>
            value={prefs.aiTone}
            options={[
              ['calm', 'Calm'],
              ['encouraging', 'Encouraging'],
              ['direct', 'Direct'],
            ]}
            onChange={(v) => prefsActions.set({ aiTone: v })}
          />
        </Labeled>
        <Labeled label="How much help?">
          <Segmented<HelpLevel>
            value={prefs.helpLevel}
            options={[
              ['lots', 'Lots'],
              ['balanced', 'Balanced'],
              ['minimal', 'Minimal'],
            ]}
            onChange={(v) => prefsActions.set({ helpLevel: v })}
          />
        </Labeled>
      </Section>

      {/* Integrations */}
      <Section icon={Link2} title="Integrations">
        <p className="text-xs text-subtle">
          OAuth is stubbed for now — connecting is a local toggle. The
          architecture is ready for real providers.
        </p>
        <div className="space-y-2">
          {prefs.integrations.map((i) => (
            <div
              key={i.id}
              className="flex items-center gap-3 rounded-xl border border-border p-3"
            >
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{i.name}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {i.desc}
                </div>
              </div>
              <Button
                variant={i.connected ? 'ghost' : 'soft'}
                size="sm"
                onClick={() => prefsActions.toggleIntegration(i.id)}
              >
                {i.connected ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" /> Connected
                  </>
                ) : (
                  'Connect'
                )}
              </Button>
            </div>
          ))}
        </div>
      </Section>

      {/* Accessibility */}
      <Section icon={Accessibility} title="Accessibility">
        <Toggle
          title="Reduce motion"
          desc="Minimize animations and transitions."
          on={prefs.reducedMotion}
          onChange={(v) => prefsActions.set({ reducedMotion: v })}
        />
        <Toggle
          title="Increase contrast"
          desc="Stronger borders and text contrast."
          on={prefs.highContrast}
          onChange={(v) => prefsActions.set({ highContrast: v })}
        />
        <p className="text-xs text-subtle">
          Astra is fully keyboard-navigable (Tab / Shift-Tab, ⌘K for search) and
          labeled for screen readers.
        </p>
      </Section>

      {/* Plan / monetization */}
      <Section icon={CreditCard} title="Plan">
        <div className="flex items-center justify-between rounded-xl border border-border p-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold capitalize">{prefs.plan}</span>
              {prefs.plan === 'premium' && <Badge tone="primary">Pro</Badge>}
            </div>
            <div className="text-xs text-muted-foreground">
              Everything is unlocked during the beta — nothing is paywalled yet.
            </div>
          </div>
          <Button
            variant={prefs.plan === 'premium' ? 'ghost' : 'primary'}
            size="sm"
            onClick={() =>
              prefsActions.set({ plan: prefs.plan === 'premium' ? 'free' : 'premium' })
            }
          >
            {prefs.plan === 'premium' ? 'Switch to Free' : 'Try Premium'}
          </Button>
        </div>
        <div className="space-y-1">
          {FEATURES.map((f) => (
            <div key={f.id} className="flex items-center gap-2 text-sm">
              <Check
                className={cn(
                  'h-3.5 w-3.5',
                  hasFeature(prefs.plan, f.tier) ? 'text-success' : 'text-muted-foreground opacity-40',
                )}
              />
              <span className={hasFeature(prefs.plan, f.tier) ? '' : 'text-muted-foreground'}>
                {f.name}
              </span>
              {f.tier === 'premium' && (
                <Badge tone="lavender" className="ml-auto">
                  Pro
                </Badge>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* Data */}
      {cloudEnabled && (
        <Section icon={Cloud} title="Account">
          <Row
            title="Signed in"
            desc={session?.user.email ?? 'Your data syncs across every device.'}
            control={
              <Badge>
                <Cloud className="h-3 w-3" /> Synced
              </Badge>
            }
          />
          <Row
            title="Sign out"
            desc="You'll be signed out on this device. Your data stays safe in the cloud."
            control={
              <Button
                variant="soft"
                size="sm"
                onClick={() => {
                  if (confirm('Sign out of Astra on this device?')) void signOut()
                }}
              >
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            }
          />
        </Section>
      )}

      <Section icon={Database} title="Data">
        <Row
          title="Start fresh"
          desc="Erase everything and begin with a completely empty profile — no classes, assignments, or demo data."
          control={
            <Button
              variant="soft"
              size="sm"
              className="text-danger"
              onClick={async () => {
                if (
                  confirm(
                    'Erase ALL data and start from a blank profile? This cannot be undone.',
                  )
                ) {
                  await startFresh()
                  location.reload()
                }
              }}
            >
              Start fresh
            </Button>
          }
        />
        <Row
          title="Load demo data"
          desc="Fill Astra with a full example student (classes, grades, colleges) — great for showing the app off. Reverse it anytime with Start fresh."
          control={
            <Button
              variant="soft"
              size="sm"
              onClick={async () => {
                if (confirm('Replace current data with the demo example?')) {
                  await loadDemo()
                  location.reload()
                }
              }}
            >
              Load demo
            </Button>
          }
        />
      </Section>
    </div>
  )
}

/* ---- helpers ---------------------------------------------------------- */
function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof User
  title: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <div className="space-y-3 p-5">{children}</div>
    </Card>
  )
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function Row({
  title,
  desc,
  control,
}: {
  title: string
  desc: string
  control: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      {control}
    </div>
  )
}

function Toggle({
  title,
  desc,
  on,
  onChange,
}: {
  title: string
  desc: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <Row
      title={title}
      desc={desc}
      control={
        <button
          role="switch"
          aria-checked={on}
          aria-label={title}
          onClick={() => onChange(!on)}
          className={cn(
            'relative h-6 w-11 rounded-full transition',
            on ? 'bg-primary' : 'bg-muted',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
              on ? 'left-[1.375rem]' : 'left-0.5',
            )}
          />
        </button>
      }
    />
  )
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: [T, string][]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex gap-1 rounded-xl bg-muted p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={cn(
            'flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition',
            value === v
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
