import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarClock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  User,
} from 'lucide-react'
import {
  actions,
  categoriesForClass,
  categoryAverage,
  classById,
  classLetter,
  classPercent,
  itemsForCategory,
  useData,
} from '#/data/store'
import type { GradeCategory, GradeItem } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Input } from '#/components/ui/Input'
import { ProgressRing } from '#/components/ui/ProgressRing'
import { ClassDialog } from '#/components/classes/ClassDialog'
import { GradeItemDialog } from '#/components/classes/GradeItemDialog'
import { FinalCalculator } from '#/components/classes/FinalCalculator'
import { colorVar, colorTint, cn } from '#/lib/utils'
import { Placeholder } from './Placeholder'
import { previews } from './previews'

export function ClassDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const data = useData()
  const cls = classById(data.classes, id)

  const [editOpen, setEditOpen] = useState(false)
  const [itemDialog, setItemDialog] = useState<{
    open: boolean
    categoryId?: string
    initial?: GradeItem
  }>({ open: false })

  const cats = useMemo(
    () => categoriesForClass(data.gradeCategories, id),
    [data.gradeCategories, id],
  )

  if (!cls) {
    return <Placeholder feature={{ ...previews['/classes'], title: 'Class not found' }} />
  }

  const pct = classPercent(data, id)
  const weightTotal = cats.reduce((s, c) => s + c.weight, 0)
  const color = colorVar(cls.colorIndex)

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">
      <Link
        to="/classes"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All classes
      </Link>

      {/* Header */}
      <Card className="mb-6 overflow-hidden">
        <div className="h-1.5 w-full" style={{ background: color }} />
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
          <ProgressRing
            value={pct ?? 0}
            size={92}
            stroke={9}
            colorVar={color}
            label={
              <div className="text-center leading-none">
                <div className="text-lg font-bold">{classLetter(data, id)}</div>
                <div className="text-[10px] text-muted-foreground">
                  {pct == null ? '—' : `${pct.toFixed(1)}%`}
                </div>
              </div>
            }
          />
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span
                className="pill"
                style={{ background: colorTint(cls.colorIndex), color }}
              >
                {cls.code}
              </span>
              {cls.isAP && <Badge tone="primary">AP · +1.0</Badge>}
              {cls.period && <Badge>{cls.period}</Badge>}
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{cls.name}</h1>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> {cls.teacher}
              </span>
              {cls.room && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {cls.room}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5" />
                {cls.meetingDays.join(' · ')}
              </span>
            </div>
          </div>
          <div className="flex gap-2 self-start">
            <Button variant="soft" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-danger hover:bg-danger-soft"
              onClick={() => {
                if (confirm(`Delete ${cls.name}? This removes its grades too.`)) {
                  actions.removeClass(cls.id)
                  navigate('/classes')
                }
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Grade breakdown */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold">Grade breakdown</h2>
                <Badge
                  tone={
                    weightTotal === 100
                      ? 'success'
                      : weightTotal === 0
                        ? 'neutral'
                        : 'warning'
                  }
                >
                  Weights: {weightTotal}%
                </Badge>
              </div>
              <Button
                variant="soft"
                size="sm"
                onClick={() =>
                  setItemDialog({ open: true, categoryId: cats[0]?.id })
                }
                disabled={cats.length === 0}
              >
                <Plus className="h-3.5 w-3.5" /> Grade
              </Button>
            </div>

            {weightTotal !== 100 && cats.length > 0 && (
              <p className="border-b border-border bg-warning-soft/40 px-5 py-2 text-xs text-warning-soft-foreground">
                Category weights add up to {weightTotal}%. Adjust them to total
                100% for an accurate grade.
              </p>
            )}

            <div className="divide-y divide-border">
              {cats.map((cat) => (
                <CategoryBlock
                  key={cat.id}
                  category={cat}
                  items={itemsForCategory(data.gradeItems, cat.id)}
                  color={color}
                  onAddItem={() =>
                    setItemDialog({ open: true, categoryId: cat.id })
                  }
                  onEditItem={(initial) =>
                    setItemDialog({ open: true, categoryId: cat.id, initial })
                  }
                />
              ))}
            </div>

            <AddCategoryRow classId={cls.id} />
          </Card>
        </div>

        {/* Calculator column */}
        <div className="space-y-6">
          <FinalCalculator
            currentPercent={pct}
            colorVar={color}
            categories={cats}
          />
        </div>
      </div>

      <ClassDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initial={cls}
        onSave={(payload) => {
          actions.updateClass(cls.id, payload)
          setEditOpen(false)
        }}
      />
      <GradeItemDialog
        open={itemDialog.open}
        onClose={() => setItemDialog({ open: false })}
        categories={cats}
        defaultCategoryId={itemDialog.categoryId}
        initial={itemDialog.initial}
        onSave={(item) => {
          if (itemDialog.initial) {
            actions.updateGradeItem(itemDialog.initial.id, item)
          } else {
            actions.addGradeItem({ ...item, classId: cls.id })
          }
          setItemDialog({ open: false })
        }}
      />
    </div>
  )
}

/* ---- a single category with its grade entries ------------------------- */
function CategoryBlock({
  category,
  items,
  color,
  onAddItem,
  onEditItem,
}: {
  category: GradeCategory
  items: GradeItem[]
  color: string
  onAddItem: () => void
  onEditItem: (item: GradeItem) => void
}) {
  const avg = categoryAverage(items)
  return (
    <div className="px-5 py-4">
      <div className="mb-2 flex items-center gap-3">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: color }}
        />
        <input
          defaultValue={category.name}
          onBlur={(e) =>
            e.target.value.trim() &&
            actions.updateCategory(category.id, { name: e.target.value.trim() })
          }
          className="min-w-0 flex-1 rounded-md bg-transparent text-sm font-semibold outline-none focus:bg-muted focus:px-1.5"
        />
        <label className="flex items-center gap-1 text-xs text-muted-foreground">
          <input
            type="number"
            min={0}
            max={100}
            defaultValue={category.weight}
            onBlur={(e) =>
              actions.updateCategory(category.id, {
                weight: Math.max(0, Number(e.target.value)),
              })
            }
            className="w-14 rounded-md border border-border bg-card px-2 py-1 text-right tabular-nums outline-none focus:border-ring"
          />
          %
        </label>
        <span className="w-14 text-right text-sm font-bold tabular-nums">
          {avg == null ? '—' : `${avg.toFixed(1)}%`}
        </span>
        <button
          onClick={() => actions.removeCategory(category.id)}
          aria-label="Remove category"
          className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-1 pl-6">
        {items.map((it) => {
          const p = it.possible > 0 ? (it.earned / it.possible) * 100 : 0
          return (
            <div
              key={it.id}
              className="group flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-muted/60"
            >
              <button
                onClick={() => onEditItem(it)}
                className="min-w-0 flex-1 truncate text-left"
              >
                {it.name}
              </button>
              <span className="tabular-nums text-muted-foreground">
                {it.earned}/{it.possible}
              </span>
              <span
                className={cn(
                  'w-14 text-right font-medium tabular-nums',
                  p >= 90
                    ? 'text-success'
                    : p >= 80
                      ? 'text-foreground'
                      : 'text-danger',
                )}
              >
                {p.toFixed(0)}%
              </span>
              <button
                onClick={() => actions.removeGradeItem(it.id)}
                aria-label="Delete grade"
                className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-danger-soft hover:text-danger-soft-foreground"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )
        })}
        <button
          onClick={onAddItem}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-primary"
        >
          <Plus className="h-3.5 w-3.5" /> Add grade to {category.name}
        </button>
      </div>
    </div>
  )
}

/* ---- inline "add category" ------------------------------------------- */
function AddCategoryRow({ classId }: { classId: string }) {
  const [name, setName] = useState('')
  const [weight, setWeight] = useState('')
  const add = () => {
    if (!name.trim()) return
    actions.addCategory({
      classId,
      name: name.trim(),
      weight: Math.max(0, Number(weight) || 0),
    })
    setName('')
    setWeight('')
  }
  return (
    <div className="flex items-center gap-2 border-t border-border px-5 py-3">
      <Input
        value={name}
        placeholder="New category (e.g. Final Exam)"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && add()}
        className="h-9 flex-1"
      />
      <div className="flex items-center gap-1">
        <Input
          value={weight}
          type="number"
          min={0}
          placeholder="20"
          onChange={(e) => setWeight(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          className="h-9 w-16 text-right"
        />
        <span className="text-sm text-muted-foreground">%</span>
      </div>
      <Button variant="soft" size="sm" onClick={add} disabled={!name.trim()}>
        <Plus className="h-3.5 w-3.5" /> Add
      </Button>
    </div>
  )
}
