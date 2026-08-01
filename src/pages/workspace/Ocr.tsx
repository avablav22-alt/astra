import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, ImagePlus, ScanText, Sparkles, Wand2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { Note } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { Select } from '#/components/ui/Input'
import { Badge } from '#/components/ui/Badge'
import { StudyMaterialsDialog } from '#/components/study/StudyMaterialsDialog'

const DEMO_TEXT = `Photosynthesis: the process by which plants convert light into chemical energy.
Chlorophyll: the green pigment that absorbs light in the chloroplast.
Light reactions: occur in the thylakoid; produce ATP and NADPH.
Calvin cycle: occurs in the stroma; fixes CO2 into glucose.`

/**
 * Camera / OCR capture flow. The recognition step is a documented stub — the
 * seam is here for a real engine (tesseract.js in-browser, or a cloud OCR
 * endpoint). Everything downstream (edit → note → study materials) is real.
 */
export function Ocr() {
  const { classes } = useData()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [image, setImage] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [classId, setClassId] = useState('')
  const [genNote, setGenNote] = useState<Note | null>(null)

  const onFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => setImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  const recognize = () => {
    // STUB: a real OCR engine would read `image` here. We prefill demo text so
    // the capture → study-materials flow is fully usable now.
    setText(DEMO_TEXT)
  }

  const saveNote = () => {
    if (!text.trim()) return
    actions.addNote({
      title: 'Scanned note',
      body: text.trim(),
      classId: classId || undefined,
      updatedAt: new Date().toISOString(),
    })
    navigate('/notes')
  }

  const makeMaterials = () => {
    if (!text.trim()) return
    setGenNote({
      id: 'ocr_temp',
      title: 'Scanned note',
      body: text.trim(),
      classId: classId || undefined,
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="mx-auto grid h-full max-w-5xl gap-4 overflow-y-auto px-4 py-6 lg:grid-cols-2 lg:px-8">
      {/* Capture */}
      <div>
        <div className="mb-2 flex items-center gap-2">
          <ScanText className="h-4 w-4 text-muted-foreground" />
          <h1 className="text-sm font-semibold">Scan notes</h1>
          <Badge tone="lavender">Recognition: stub</Badge>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        {image ? (
          <div className="card overflow-hidden">
            <img src={image} alt="Captured note" className="max-h-80 w-full object-contain" />
            <div className="flex gap-2 p-3">
              <Button variant="soft" size="sm" onClick={() => fileRef.current?.click()}>
                Replace
              </Button>
              <Button variant="accent" size="sm" onClick={recognize} className="flex-1">
                <Wand2 className="h-3.5 w-3.5" /> Recognize text
              </Button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className="grid min-h-64 w-full place-items-center rounded-3xl border-2 border-dashed border-border text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            <span className="flex flex-col items-center gap-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-muted">
                <ImagePlus className="h-6 w-6" />
              </span>
              <span className="text-sm font-medium">Take or upload a photo</span>
              <span className="text-xs text-subtle">
                Handwritten notes, worksheets, whiteboards
              </span>
            </span>
          </button>
        )}
        <p className="mt-3 text-[11px] text-subtle">
          Recognition is a stub in this build. The seam is wired for a real OCR
          engine (tesseract.js in-browser or a cloud endpoint) — the flow below is
          fully functional today.
        </p>
      </div>

      {/* Recognized text */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recognized text</h2>
          <button
            onClick={() => setText(DEMO_TEXT)}
            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <Sparkles className="h-3 w-3" /> Use sample
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Recognized text appears here — edit freely before saving."
          className="h-56 w-full resize-none rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed outline-none focus:border-ring"
        />
        <div className="mt-3 flex items-center gap-2">
          <Select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="h-10 w-auto"
          >
            <option value="">No class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
          </Select>
          <Button
            variant="soft"
            onClick={saveNote}
            disabled={!text.trim()}
            className="flex-1"
          >
            <FileText className="h-4 w-4" /> Save as note
          </Button>
          <Button
            variant="primary"
            onClick={makeMaterials}
            disabled={!text.trim()}
          >
            <Sparkles className="h-4 w-4" /> Study materials
          </Button>
        </div>
      </div>

      <StudyMaterialsDialog
        open={!!genNote}
        onClose={() => setGenNote(null)}
        note={genNote ?? undefined}
      />
    </div>
  )
}
