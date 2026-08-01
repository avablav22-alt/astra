import { Download, GraduationCap } from 'lucide-react'
import { computeGpa, useData } from '#/data/store'
import { Button } from '#/components/ui/Button'

/** A resume auto-assembled from the student's real data — activities,
 *  portfolio, GPA, classes. Print to PDF via the browser. */
export function Resume() {
  const data = useData()
  const { student, activities, portfolio, classes } = data
  const gpa = computeGpa(data)

  const skills = Array.from(
    new Set([
      ...portfolio.flatMap((p) => p.tags),
      ...activities.map((a) => a.category),
    ]),
  ).slice(0, 12)

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <GraduationCap className="h-4 w-4" /> Resume
        </div>
        <Button variant="primary" onClick={() => window.print()}>
          <Download className="h-4 w-4" /> Print / Save PDF
        </Button>
      </div>

      <div className="card mx-auto max-w-2xl p-8 print:border-0 print:shadow-none">
        {/* Header */}
        <div className="border-b border-border pb-4 text-center">
          <h1 className="text-3xl font-bold tracking-tight">{student.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {student.school} · {student.gradeLabel}
          </p>
        </div>

        {/* Education */}
        <Section title="Education">
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">{student.school}</span>
            <span className="text-sm text-muted-foreground">Expected {new Date().getFullYear() + (12 - student.gradeYear)}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Weighted GPA {gpa.weighted.toFixed(2)} · Unweighted {gpa.unweighted.toFixed(2)}
          </p>
          <p className="mt-1 text-sm">
            <span className="font-medium">Rigor: </span>
            {classes.filter((c) => c.isAP).length} AP courses —{' '}
            {classes
              .filter((c) => c.isAP)
              .map((c) => c.name)
              .join(', ')}
          </p>
        </Section>

        {/* Activities */}
        <Section title="Activities & Leadership">
          <div className="space-y-3">
            {activities.map((a) => (
              <div key={a.id}>
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold">
                    {a.role}, {a.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {a.years.map((y) => `Gr ${y}`).join(', ')}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{a.description}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Projects */}
        {portfolio.length > 0 && (
          <Section title="Projects & Work">
            <div className="space-y-2">
              {portfolio.map((p) => (
                <div key={p.id}>
                  <span className="font-semibold">{p.title}</span>
                  <span className="text-sm text-muted-foreground"> — {p.description}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <Section title="Skills & Interests">
            <p className="text-sm">{skills.join(' · ')}</p>
          </Section>
        )}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">
        {title}
      </h2>
      {children}
    </div>
  )
}
