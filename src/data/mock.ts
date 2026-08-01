import type {
  Assignment,
  AiInsight,
  BrainDumpItem,
  CalendarEvent,
  Class,
  Essay,
  FlashcardDeck,
  GradeCategory,
  GradeItem,
  Habit,
  JournalEntry,
  Note,
  Reading,
  Resource,
  Source,
  Student,
  Weekday,
} from './types'

/* ---------------------------------------------------------------------------
   Date helpers — everything is anchored to "now" so the demo always looks live.
--------------------------------------------------------------------------- */
const now = new Date()

function at(dayOffset: number, hour: number, minute = 0): string {
  const d = new Date(now)
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/* ---------------------------------------------------------------------------
   Student
--------------------------------------------------------------------------- */
export const student: Student = {
  id: 'stu_1',
  name: 'Ava Chen',
  school: 'Riverside High School',
  gradeYear: 11,
  gradeLabel: '11th grade',
  avatarInitials: 'AC',
  gpaGoal: 4.0,
  streakDays: 12,
  level: 7,
  xp: 640,
  xpToNext: 1000,
}

/* ---------------------------------------------------------------------------
   Classes
--------------------------------------------------------------------------- */
const D = (...days: Weekday[]) => days

export const classes: Class[] = [
  {
    id: 'cls_apush',
    name: 'AP U.S. History',
    code: 'APUSH',
    teacher: 'Ms. Okafor',
    room: '214',
    colorIndex: 1,
    credits: 1,
    isAP: true,
    trend: -1.4,
    meetingDays: D('Mon', 'Wed', 'Fri'),
    period: 'P2',
  },
  {
    id: 'cls_calc',
    name: 'AP Calculus BC',
    code: 'CALC BC',
    teacher: 'Mr. Delgado',
    room: '301',
    colorIndex: 2,
    credits: 1,
    isAP: true,
    trend: 2.1,
    meetingDays: D('Mon', 'Tue', 'Thu', 'Fri'),
    period: 'P4',
  },
  {
    id: 'cls_bio',
    name: 'AP Biology',
    code: 'BIO',
    teacher: 'Dr. Nunes',
    room: 'Lab B',
    colorIndex: 3,
    credits: 1,
    isAP: true,
    trend: 0.6,
    meetingDays: D('Tue', 'Thu'),
    period: 'P1',
  },
  {
    id: 'cls_eng',
    name: 'English 11 Honors',
    code: 'ENG H',
    teacher: 'Mr. Halvorsen',
    room: '118',
    colorIndex: 5,
    credits: 1,
    isAP: false,
    trend: 3.2,
    meetingDays: D('Mon', 'Wed', 'Fri'),
    period: 'P6',
  },
  {
    id: 'cls_span',
    name: 'Spanish IV',
    code: 'SPAN IV',
    teacher: 'Sra. Rivera',
    room: '223',
    colorIndex: 6,
    credits: 1,
    isAP: false,
    trend: 0.2,
    meetingDays: D('Mon', 'Tue', 'Wed', 'Thu', 'Fri'),
    period: 'P3',
  },
]

export const gradeCategories: GradeCategory[] = [
  // APUSH
  { id: 'gc_ap_t', classId: 'cls_apush', name: 'Tests', weight: 40 },
  { id: 'gc_ap_e', classId: 'cls_apush', name: 'Essays', weight: 30 },
  { id: 'gc_ap_h', classId: 'cls_apush', name: 'Homework', weight: 20 },
  { id: 'gc_ap_p', classId: 'cls_apush', name: 'Participation', weight: 10 },
  // Calc BC
  { id: 'gc_ca_e', classId: 'cls_calc', name: 'Exams', weight: 50 },
  { id: 'gc_ca_q', classId: 'cls_calc', name: 'Quizzes', weight: 30 },
  { id: 'gc_ca_h', classId: 'cls_calc', name: 'Homework', weight: 20 },
  // Bio
  { id: 'gc_bi_t', classId: 'cls_bio', name: 'Tests', weight: 40 },
  { id: 'gc_bi_l', classId: 'cls_bio', name: 'Labs', weight: 35 },
  { id: 'gc_bi_h', classId: 'cls_bio', name: 'Homework', weight: 25 },
  // English
  { id: 'gc_en_e', classId: 'cls_eng', name: 'Essays', weight: 40 },
  { id: 'gc_en_r', classId: 'cls_eng', name: 'Reading', weight: 30 },
  { id: 'gc_en_p', classId: 'cls_eng', name: 'Participation', weight: 30 },
  // Spanish
  { id: 'gc_sp_t', classId: 'cls_span', name: 'Tests', weight: 40 },
  { id: 'gc_sp_q', classId: 'cls_span', name: 'Quizzes', weight: 30 },
  { id: 'gc_sp_h', classId: 'cls_span', name: 'Homework', weight: 30 },
]

/* Seed grade entries. Category average = sum(earned)/sum(possible); the class
   grade blends categories by weight. These land each class near its snapshot. */
let gi = 0
const item = (
  classId: string,
  categoryId: string,
  name: string,
  earned: number,
  possible: number,
  dayOffset: number,
): GradeItem => ({
  id: `gi_${gi++}`,
  classId,
  categoryId,
  name,
  earned,
  possible,
  date: at(dayOffset, 12),
})

export const gradeItems: GradeItem[] = [
  // APUSH → ~91.8
  item('cls_apush', 'gc_ap_t', 'Unit 5 Test', 88, 100, -28),
  item('cls_apush', 'gc_ap_t', 'Unit 6 Test', 92, 100, -12),
  item('cls_apush', 'gc_ap_e', 'LEQ: Gilded Age', 27, 30, -21),
  item('cls_apush', 'gc_ap_e', 'SAQ Set 4', 17.6, 20, -9),
  item('cls_apush', 'gc_ap_h', 'Reading Ch. 19', 10, 10, -18),
  item('cls_apush', 'gc_ap_h', 'Reading Ch. 20', 9.5, 10, -11),
  item('cls_apush', 'gc_ap_h', 'Reading Ch. 21', 10, 10, -1),
  item('cls_apush', 'gc_ap_p', 'Seminar — Q3', 9.5, 10, -7),

  // Calc BC → ~89.1
  item('cls_calc', 'gc_ca_e', 'Unit 5 Exam', 85, 100, -26),
  item('cls_calc', 'gc_ca_e', 'Unit 6 Exam', 88, 100, -10),
  item('cls_calc', 'gc_ca_q', 'Quiz — Integration', 18, 20, -19),
  item('cls_calc', 'gc_ca_q', 'Quiz — Parametrics', 18.4, 20, -8),
  item('cls_calc', 'gc_ca_h', 'Problem Set 5', 19, 20, -15),
  item('cls_calc', 'gc_ca_h', 'Problem Set 6', 18, 20, -4),

  // Bio → ~95.0
  item('cls_bio', 'gc_bi_t', 'Genetics Test', 47, 50, -24),
  item('cls_bio', 'gc_bi_t', 'Evolution Test', 48, 50, -9),
  item('cls_bio', 'gc_bi_l', 'Lab: Osmosis', 46, 50, -20),
  item('cls_bio', 'gc_bi_l', 'Lab: Photosynthesis', 48, 50, -6),
  item('cls_bio', 'gc_bi_h', 'Homework Set 4', 49, 50, -13),
  item('cls_bio', 'gc_bi_h', 'Homework Set 5', 47.5, 50, -3),

  // English → ~89.9
  item('cls_eng', 'gc_en_e', 'Analytical Essay', 88, 100, -22),
  item('cls_eng', 'gc_en_e', 'Compare/Contrast', 90, 100, -8),
  item('cls_eng', 'gc_en_r', 'Reading Quiz — Gatsby', 92, 100, -16),
  item('cls_eng', 'gc_en_r', 'Reading Quiz — Ch. 5–7', 88, 100, -5),
  item('cls_eng', 'gc_en_p', 'Discussion — Week 4', 91, 100, -6),

  // Spanish → ~96.0
  item('cls_span', 'gc_sp_t', 'Examen Unidad 4', 95, 100, -20),
  item('cls_span', 'gc_sp_t', 'Examen Unidad 5', 97, 100, -7),
  item('cls_span', 'gc_sp_q', 'Prueba — Vocab', 96, 100, -14),
  item('cls_span', 'gc_sp_q', 'Prueba — Subjuntivo', 98, 100, -4),
  item('cls_span', 'gc_sp_h', 'Tarea — Ensayo', 95, 100, -9),
]

/* ---------------------------------------------------------------------------
   Assignments — a realistic mix across classes and the coming week.
--------------------------------------------------------------------------- */
export const assignments: Assignment[] = [
  {
    id: 'a_1',
    classId: 'cls_apush',
    title: 'DBQ Essay: Progressive Era',
    categoryId: 'gc_2',
    dueDate: at(0, 23, 59),
    status: 'in_progress',
    estMinutes: 120,
    pointsPossible: 100,
    weightHint: 'high',
  },
  {
    id: 'a_2',
    classId: 'cls_calc',
    title: 'Problem Set 7 — Series & Convergence',
    categoryId: 'gc_7',
    dueDate: at(1, 8, 0),
    status: 'todo',
    estMinutes: 75,
    pointsPossible: 40,
    weightHint: 'medium',
  },
  {
    id: 'a_3',
    classId: 'cls_bio',
    title: 'Lab Report: Enzyme Kinetics',
    dueDate: at(2, 23, 59),
    status: 'todo',
    estMinutes: 90,
    pointsPossible: 50,
    weightHint: 'high',
  },
  {
    id: 'a_4',
    classId: 'cls_calc',
    title: 'Unit 7 Exam — Infinite Series',
    categoryId: 'gc_5',
    dueDate: at(3, 10, 0),
    status: 'todo',
    estMinutes: 0,
    pointsPossible: 100,
    weightHint: 'high',
  },
  {
    id: 'a_5',
    classId: 'cls_eng',
    title: 'Annotated Bibliography — Research Paper',
    dueDate: at(4, 23, 59),
    status: 'todo',
    estMinutes: 60,
    pointsPossible: 30,
    weightHint: 'medium',
  },
  {
    id: 'a_6',
    classId: 'cls_span',
    title: 'Vocab Quiz — Unidad 6',
    dueDate: at(1, 11, 0),
    status: 'todo',
    estMinutes: 30,
    pointsPossible: 20,
    weightHint: 'low',
  },
  {
    id: 'a_7',
    classId: 'cls_apush',
    title: 'Reading: Chapter 21 + notes',
    categoryId: 'gc_3',
    dueDate: at(-1, 8, 0),
    status: 'done',
    estMinutes: 45,
    pointsPossible: 10,
    weightHint: 'low',
  },
  {
    id: 'a_8',
    classId: 'cls_bio',
    title: 'Cell Respiration Quiz',
    dueDate: at(-2, 9, 0),
    status: 'graded',
    estMinutes: 0,
    pointsPossible: 25,
    pointsEarned: 23,
    weightHint: 'medium',
  },
  {
    id: 'a_9',
    classId: 'cls_eng',
    title: 'Rhetorical Analysis — draft',
    dueDate: at(6, 23, 59),
    status: 'todo',
    estMinutes: 90,
    pointsPossible: 40,
    weightHint: 'medium',
  },
]

/* ---------------------------------------------------------------------------
   Today's schedule — class periods + a study block.
--------------------------------------------------------------------------- */
export const events: CalendarEvent[] = [
  {
    id: 'e_1',
    title: 'AP Biology',
    kind: 'class',
    classId: 'cls_bio',
    start: at(0, 8, 5),
    end: at(0, 9, 25),
    location: 'Lab B',
  },
  {
    id: 'e_2',
    title: 'AP U.S. History',
    kind: 'class',
    classId: 'cls_apush',
    start: at(0, 9, 35),
    end: at(0, 10, 55),
    location: 'Rm 214',
  },
  {
    id: 'e_3',
    title: 'Spanish IV',
    kind: 'class',
    classId: 'cls_span',
    start: at(0, 11, 5),
    end: at(0, 12, 0),
    location: 'Rm 223',
  },
  {
    id: 'e_4',
    title: 'AP Calculus BC',
    kind: 'class',
    classId: 'cls_calc',
    start: at(0, 13, 0),
    end: at(0, 14, 20),
    location: 'Rm 301',
  },
  {
    id: 'e_5',
    title: 'Study block · DBQ Essay',
    kind: 'study',
    classId: 'cls_apush',
    start: at(0, 15, 30),
    end: at(0, 17, 0),
    location: 'Library',
  },
  {
    id: 'e_6',
    title: 'Calc BC — Unit 7 review',
    kind: 'study',
    classId: 'cls_calc',
    start: at(0, 19, 30),
    end: at(0, 20, 30),
    location: 'Home',
  },
]

/* ---------------------------------------------------------------------------
   GPA trend (last 6 grading snapshots) — for the dashboard sparkline.
--------------------------------------------------------------------------- */
export const gpaHistory: { label: string; weighted: number; unweighted: number }[] =
  [
    { label: 'Sep', weighted: 4.31, unweighted: 3.72 },
    { label: 'Oct', weighted: 4.38, unweighted: 3.78 },
    { label: 'Nov', weighted: 4.42, unweighted: 3.81 },
    { label: 'Dec', weighted: 4.4, unweighted: 3.79 },
    { label: 'Jan', weighted: 4.47, unweighted: 3.86 },
    { label: 'Feb', weighted: 4.52, unweighted: 3.9 },
  ]

/* ---------------------------------------------------------------------------
   The single AI insight shown on the dashboard — the "here's what matters" line.
--------------------------------------------------------------------------- */
/* ---------------------------------------------------------------------------
   Notes
--------------------------------------------------------------------------- */
export const notes: Note[] = [
  {
    id: 'note_1',
    classId: 'cls_bio',
    title: 'Enzyme Kinetics',
    updatedAt: at(-1, 16),
    pinned: true,
    body: `Enzymes are biological catalysts that lower activation energy.
Active site: the region where the substrate binds.
Substrate: the reactant an enzyme acts on.
Km: the substrate concentration at half of Vmax; a measure of affinity.
Vmax: the maximum reaction rate when the enzyme is saturated.
Competitive inhibition: inhibitor competes for the active site; raises Km, Vmax unchanged.
Noncompetitive inhibition: inhibitor binds elsewhere; lowers Vmax, Km unchanged.
Temperature and pH affect enzyme activity by changing protein shape (denaturation).`,
  },
  {
    id: 'note_2',
    classId: 'cls_apush',
    title: 'The Progressive Era',
    updatedAt: at(-2, 11),
    body: `The Progressive Era (1896-1917) was a period of social activism and reform.
Muckrakers: journalists who exposed corruption (Upton Sinclair, Ida Tarbell).
16th Amendment: established the federal income tax.
17th Amendment: direct election of senators.
18th Amendment: prohibition of alcohol.
19th Amendment: women's suffrage.
Trust-busting: breaking up monopolies under the Sherman Antitrust Act.`,
  },
  {
    id: 'note_3',
    classId: undefined,
    title: 'Quick capture',
    updatedAt: at(0, 9),
    body: `Ask Sra. Rivera about the essay rubric.
Study group Thursday 6pm.`,
  },
]

/* ---------------------------------------------------------------------------
   Flashcard decks
--------------------------------------------------------------------------- */
export const decks: FlashcardDeck[] = [
  {
    id: 'deck_1',
    classId: 'cls_bio',
    title: 'Bio · Enzyme Kinetics',
    createdAt: at(-1, 16),
    cards: [
      ['What does an enzyme do to activation energy?', 'Lowers it — enzymes are catalysts.'],
      ['What is Km?', 'The substrate concentration at half of Vmax (affinity measure).'],
      ['Competitive inhibition affects Km and Vmax how?', 'Raises Km; Vmax unchanged.'],
      ['Noncompetitive inhibition affects Km and Vmax how?', 'Lowers Vmax; Km unchanged.'],
      ['What is the active site?', 'The region of an enzyme where the substrate binds.'],
    ].map(([front, back], i) => ({
      id: `fc_${i}`,
      front,
      back,
      ease: 2.5,
      intervalDays: 0,
      due: at(0, 8),
      reps: 0,
    })),
  },
]

/* ---------------------------------------------------------------------------
   Reading Mode / Essay Studio / Research — light seeds
--------------------------------------------------------------------------- */
export const readings: Reading[] = [
  {
    id: 'read_1',
    classId: 'cls_apush',
    title: 'The Jungle and the Pure Food and Drug Act',
    source: 'Excerpt · APUSH reader',
    createdAt: at(-3, 15),
    highlights: [],
    content: `Upton Sinclair published "The Jungle" in 1906, intending to expose the harsh conditions of immigrant laborers in Chicago's meatpacking industry. Instead, the public fixated on his descriptions of unsanitary food production. The outcry was immediate and loud.

Within months, Congress passed the Pure Food and Drug Act and the Meat Inspection Act. Sinclair famously remarked, "I aimed at the public's heart, and by accident I hit it in the stomach."

The episode shows how muckraking journalism could translate directly into federal regulation during the Progressive Era, even when the resulting reforms differed from a writer's original intent.`,
  },
]

export const essays: Essay[] = [
  {
    id: 'essay_1',
    classId: 'cls_eng',
    title: 'The Cost of the American Dream in Gatsby',
    thesis:
      'In The Great Gatsby, Fitzgerald argues that the American Dream is corrupted by the very wealth it promises, leaving its pursuers spiritually empty.',
    outline: [
      'Intro — hook + thesis',
      'Gatsby’s wealth as illusion (the parties)',
      'The green light as unreachable desire',
      'Daisy as the dream’s hollow prize',
      'Conclusion — the dream’s cost',
    ],
    body: `Jay Gatsby throws lavish parties every weekend, yet stands apart from them, watching. The spectacle of his wealth is meant to win Daisy, but it only underscores his isolation.

The green light at the end of Daisy's dock symbolizes a desire that recedes as fast as it is approached.`,
    updatedAt: at(-1, 20),
  },
]

export const sources: Source[] = [
  {
    id: 'src_1',
    classId: 'cls_eng',
    kind: 'book',
    title: 'The Great Gatsby',
    author: 'Fitzgerald, F. Scott',
    year: '1925',
    publisher: "Charles Scribner's Sons",
    notes: 'Primary text. Green light motif — Ch. 1 and Ch. 9.',
  },
]

/* ---------------------------------------------------------------------------
   Journal / Habits / Brain Dump / Resources
--------------------------------------------------------------------------- */
function day(offset: number): string {
  const d = new Date(now)
  d.setDate(d.getDate() + offset)
  return d.toISOString().slice(0, 10)
}

export const journal: JournalEntry[] = [
  {
    id: 'j_1',
    date: day(-1),
    mood: 4,
    text: 'Finally understood series convergence in Calc — the ratio test clicked during the study block. Felt good to get ahead of the exam.',
    wins: ['Finished PSet 6 early', 'Helped a friend with APUSH'],
  },
  {
    id: 'j_2',
    date: day(-3),
    mood: 3,
    text: 'Busy day, a bit scattered. Need to start the DBQ essay sooner next time instead of letting it pile up.',
    wins: ['Read two chapters'],
  },
]

export const habits: Habit[] = [
  {
    id: 'h_1',
    name: 'Review flashcards',
    emoji: '🧠',
    colorIndex: 1,
    createdAt: day(-30),
    completions: [day(-1), day(-2), day(-3), day(-5), day(-6)],
  },
  {
    id: 'h_2',
    name: 'Read 20 minutes',
    emoji: '📖',
    colorIndex: 3,
    createdAt: day(-30),
    completions: [day(-1), day(-2), day(-4)],
  },
  {
    id: 'h_3',
    name: 'No phone while studying',
    emoji: '🌙',
    colorIndex: 5,
    createdAt: day(-30),
    completions: [day(-1), day(-2), day(-3), day(-4)],
  },
]

export const brainDump: BrainDumpItem[] = [
  { id: 'bd_1', text: 'Email Mr. Delgado about the exam retake policy', createdAt: at(0, 8) },
  { id: 'bd_2', text: 'Idea for Gatsby essay: tie green light to Ch. 9 ending', createdAt: at(0, 9) },
  { id: 'bd_3', text: 'Buy graphing paper for calc', createdAt: at(-1, 20) },
]

export const resources: Resource[] = [
  {
    id: 'r_1',
    classId: 'cls_calc',
    kind: 'video',
    title: '3Blue1Brown — Essence of Calculus',
    url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr',
    note: 'Best intuition for derivatives and integrals.',
  },
  {
    id: 'r_2',
    classId: 'cls_bio',
    kind: 'link',
    title: 'Khan Academy — AP Biology',
    url: 'https://www.khanacademy.org/science/ap-biology',
    note: 'Practice questions by unit.',
  },
  {
    id: 'r_3',
    classId: 'cls_apush',
    kind: 'article',
    title: 'The Progressive Era — overview',
    url: 'https://www.gilderlehrman.org/',
    note: 'Primary sources for DBQs.',
  },
]

export const insight: AiInsight = {
  id: 'ai_1',
  tone: 'focus',
  headline: 'Protect your APUSH grade today',
  body: "The Progressive Era DBQ is due tonight and Essays are 30% of your APUSH grade — the single highest-impact thing you can do today. I've reserved a 90-minute study block at 3:30. Knock out the outline first; you'll be 70% done in the first 25 minutes.",
  action: 'Open study plan',
}
