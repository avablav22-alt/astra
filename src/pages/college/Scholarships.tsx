import { useState } from 'react'
import { Award, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { Scholarship } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'
import { dueLabel } from '#/lib/format'
import { cn } from '#/lib/utils'

const STATUS: Scholarship['status'][] = ['saved', 'applying', 'submitted', 'won']

export function Scholarships() {
  const { scholarships } = useData()
  const [open, setOpen] = useState(false)
  const potential = scholarships
    .filter((s) => s.status !== 'won')
    .reduce((sum, s) => sum + s.amount, 0)
  const won = scholarships.filter((s) => s.status === 'won').reduce((s, x) => s + x.amount, 0)

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Award className="h-4 w-4" /> Scholarships
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            ${potential.toLocaleString()} in play
            {won > 0 && (
              <span className="ml-2 text-base font-semibold text-success">
                · ${won.toLocaleString()} won
              </span>
            )}
          </h1>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </header>

      <div className="space-y-3">
        {scholarships.map((s) => {
          const dl = s.deadline ? dueLabel(s.deadline) : null
          return (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{s.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    ${s.amount.toLocaleString()}
                    {dl && ` · ${dl.text}`}
                  </p>
                  {s.requirement && (
                    <p className="mt-1 text-xs italic text-muted-foreground">
                      {s.requirement}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={s.status}
                    onChange={(e) =>
                      actions.updateScholarship(s.id, {
                        status: e.target.value as Scholarship['status'],
                      })
                    }
                    className={cn(
                      'h-8 w-auto text-xs capitalize',
                      s.status === 'won' && 'text-success',
                    )}
                  >
                    {STATUS.map((st) => (
                      <option key={st} value={st} className="capitalize">
                        {st}
                      </option>
                    ))}
                  </Select>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground hover:text-accent"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    onClick={() => actions.removeScholarship(s.id)}
                    aria-label="Remove"
                    className="text-muted-foreground hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <AddDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function AddDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [req, setReq] = useState('')
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a scholarship"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!name.trim()}
            onClick={() => {
              actions.addScholarship({
                name: name.trim(),
                amount: Number(amount) || 0,
                status: 'saved',
                requirement: req.trim() || undefined,
              })
              setName('')
              setAmount('')
              setReq('')
              onClose()
            }}
          >
            Add
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Name">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </Field>
        <Field label="Amount ($)">
          <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Requirement" hint="optional">
          <Input value={req} onChange={(e) => setReq(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}
