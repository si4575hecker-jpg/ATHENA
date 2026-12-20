export const SUBJECT_IDS = ['math', 'physics', 'chemistry', 'biology', 'english', 'test', 'review'] as const
export type SubjectId = (typeof SUBJECT_IDS)[number]

export const SUBJECTS: Record<SubjectId, { label: string; color: string }> = {
  math: { label: 'Maths', color: 'var(--chart-2)' },
  physics: { label: 'Physics', color: 'var(--chart-1)' },
  chemistry: { label: 'Chemistry', color: 'var(--chart-3)' },
  biology: { label: 'Biology', color: 'var(--chart-4)' },
  english: { label: 'English', color: 'var(--chart-5)' },
  test: { label: 'Mock Test', color: 'var(--primary)' },
  review: { label: 'Review', color: 'var(--chart-2)' },
}

export type Session = {
  id: string
  weekOffset: number
  day: number
  start: number
  duration: number
  subject: SubjectId
  title: string
}

export type Priority = 'high' | 'medium' | 'low'

export type Task = {
  id: string
  title: string
  priority: Priority
  due: string
  done: boolean
}

export const START_HOUR = 6
export const END_HOUR = 23

const seed: Array<[number, number, number, SubjectId, string]> = [
  [0, 7, 1, 'math', 'Mathematics'],
  [0, 8.5, 1.5, 'physics', 'Physics Practice'],
  [0, 15, 1, 'chemistry', 'Chemistry Revision'],
  [0, 19, 2, 'test', 'Mock Test'],
  [1, 7, 1.5, 'physics', 'Physics Theory'],
  [1, 11, 1, 'math', 'Mathematics Quiz'],
  [1, 16.5, 1, 'biology', 'Biology Notes'],
  [2, 7, 1.5, 'chemistry', 'Chemistry Revision'],
  [2, 13, 1, 'english', 'English Essay'],
  [2, 18, 1.5, 'math', 'Maths Practice'],
  [3, 7, 1, 'physics', 'Physics'],
  [3, 11, 1.5, 'chemistry', 'Chemistry Practice'],
  [3, 17, 2, 'test', 'Mock Test'],
  [4, 7, 1.5, 'math', 'Mathematics'],
  [4, 9, 1, 'biology', 'Biology Revision'],
  [4, 15, 1.5, 'physics', 'Physics Practice'],
  [5, 7, 1.5, 'chemistry', 'Chemistry'],
  [5, 12, 1, 'math', 'Maths Revision'],
  [5, 17, 1, 'physics', 'DPP'],
  [6, 7, 3, 'test', 'Mock Test'],
  [6, 11.5, 1.5, 'review', 'Analysis & Review'],
  [6, 17, 1, 'chemistry', 'Light Study'],
]

export const INITIAL_SESSIONS: Session[] = seed.map(([day, start, duration, subject, title], i) => ({
  id: `s${i}`,
  weekOffset: 0,
  day,
  start,
  duration,
  subject,
  title,
}))

export const INITIAL_TASKS: Task[] = [
  { id: 't1', title: 'Physics Worksheet', priority: 'high', due: 'Today', done: false },
  { id: 't2', title: 'Math Revision', priority: 'high', due: 'Today', done: false },
  { id: 't3', title: 'Chemistry Notes', priority: 'medium', due: 'Tomorrow', done: false },
  { id: 't4', title: 'English Essay', priority: 'medium', due: 'Fri', done: false },
  { id: 't5', title: 'Plan next week', priority: 'low', due: 'Sat', done: false },
]

export const DAILY_FOCUS_TREND = [72, 78, 84, 80, 88, 86, 92]

export function startOfWeek(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diff = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - diff)
  return d
}

export function addDays(date: Date, days: number) {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function toISODate(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

export function formatHour(hour: number) {
  const h = Math.floor(hour)
  const m = Math.round((hour - h) * 60)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`
}

export function formatDuration(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)}m`
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return m ? `${h}h ${m}m` : `${h}h`
}

export function formatClock(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = Math.floor(totalSeconds % 60)
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}
