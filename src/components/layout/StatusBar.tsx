import { CircleDot, Clock, ListChecks, Zap } from 'lucide-react'
import { useData } from '#/data/store'
import { rankedAssignments } from '#/data/store'
import { fullDate } from '#/lib/format'

/** The bottom status bar — a calm, always-on summary of the day. */
export function StatusBar() {
  const { assignments, classes, student, events } = useData()
  const openCount = rankedAssignments(assignments, classes).length
  const studyBlocks = events.filter((e) => e.kind === 'study').length

  return (
    <footer className="sticky bottom-0 z-10 flex h-9 items-center gap-4 border-t border-border bg-surface/80 px-4 text-[11px] text-muted-foreground backdrop-blur-xl lg:px-6">
      <span className="flex items-center gap-1.5">
        <CircleDot className="h-3 w-3 text-success" />
        <span className="font-medium text-foreground">All synced</span>
      </span>
      <span className="hidden items-center gap-1.5 sm:flex">
        <Clock className="h-3 w-3" />
        {fullDate()}
      </span>
      <span className="flex items-center gap-1.5">
        <ListChecks className="h-3 w-3" />
        {openCount} open
      </span>
      <span className="hidden items-center gap-1.5 md:flex">
        <Zap className="h-3 w-3 text-warning" />
        {studyBlocks} study blocks today
      </span>
      <span className="ml-auto flex items-center gap-1.5">
        Level {student.level} · {student.xp}/{student.xpToNext} XP
      </span>
    </footer>
  )
}
