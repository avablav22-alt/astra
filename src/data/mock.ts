import type {
  Assignment,
  AiInsight,
  CalendarEvent,
  Class,
  GradeCategory,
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
    currentGrade: 91.2,
    letter: 'A-',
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
    currentGrade: 88.6,
    letter: 'B+',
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
    currentGrade: 94.8,
    letter: 'A',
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
    currentGrade: 89.9,
    letter: 'B+',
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
    currentGrade: 96.1,
    letter: 'A',
    trend: 0.2,
    meetingDays: D('Mon', 'Tue', 'Wed', 'Thu', 'Fri'),
    period: 'P3',
  },
]

export const gradeCategories: GradeCategory[] = [
  { id: 'gc_1', classId: 'cls_apush', name: 'Tests', weight: 40 },
  { id: 'gc_2', classId: 'cls_apush', name: 'Essays', weight: 30 },
  { id: 'gc_3', classId: 'cls_apush', name: 'Homework', weight: 20 },
  { id: 'gc_4', classId: 'cls_apush', name: 'Participation', weight: 10 },
  { id: 'gc_5', classId: 'cls_calc', name: 'Exams', weight: 50 },
  { id: 'gc_6', classId: 'cls_calc', name: 'Quizzes', weight: 30 },
  { id: 'gc_7', classId: 'cls_calc', name: 'Homework', weight: 20 },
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
export const insight: AiInsight = {
  id: 'ai_1',
  tone: 'focus',
  headline: 'Protect your APUSH grade today',
  body: "The Progressive Era DBQ is due tonight and Essays are 30% of your APUSH grade — the single highest-impact thing you can do today. I've reserved a 90-minute study block at 3:30. Knock out the outline first; you'll be 70% done in the first 25 minutes.",
  action: 'Open study plan',
}
