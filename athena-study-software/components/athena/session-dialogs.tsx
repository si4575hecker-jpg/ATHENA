'use client'

import { useState } from 'react'
import { Play, Trash2 } from 'lucide-react'
import {
  END_HOUR,
  START_HOUR,
  SUBJECTS,
  SUBJECT_IDS,
  addDays,
  formatDuration,
  formatHour,
  type Session,
  type SubjectId,
} from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { Modal, SubjectIcon, fieldClass } from './primitives'

export type SessionDraft = { weekOffset: number; day: number; start: number }

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const START_OPTIONS = Array.from({ length: (END_HOUR - START_HOUR) * 2 }, (_, i) => START_HOUR + i / 2)
const DURATIONS = [0.5, 1, 1.5, 2, 2.5, 3]

export function AddSessionDialog({
  draft,
  onClose,
  anchor,
}: {
  draft: SessionDraft | null
  onClose: () => void
  anchor: Date | null
}) {
  return (
    <Modal open={!!draft} onClose={onClose} title="New study session">
      {draft && <AddSessionForm key={`${draft.weekOffset}-${draft.day}-${draft.start}`} draft={draft} onClose={onClose} anchor={anchor} />}
    </Modal>
  )
}

function AddSessionForm({ draft, onClose, anchor }: { draft: SessionDraft; onClose: () => void; anchor: Date | null }) {
  const { addSessions } = useAthena()
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState<SubjectId>('math')
  const [day, setDay] = useState(draft.day)
  const [start, setStart] = useState(draft.start)
  const [duration, setDuration] = useState(1)

  return (
    <form
      className="flex flex-col gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault()
        addSessions([
          {
            weekOffset: draft.weekOffset,
            day,
            start,
            duration: Math.min(duration, END_HOUR - start),
            subject,
            title: title.trim() || SUBJECTS[subject].label,
          },
        ])
        onClose()
      }}
    >
      <label className="flex flex-col gap-1.5 text-sm">
        Title
        <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Organic Chemistry" maxLength={60} />
      </label>
      <fieldset className="flex flex-col gap-1.5 text-sm">
        <legend className="pb-1.5">Subject</legend>
        <div className="flex flex-wrap gap-2">
          {SUBJECT_IDS.map((id) => (
            <label
              key={id}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs has-checked:border-primary has-checked:bg-secondary"
            >
              <input type="radio" name="subject" value={id} checked={subject === id} onChange={() => setSubject(id)} className="sr-only" />
              <SubjectIcon subject={id} className="size-3.5" />
              {SUBJECTS[id].label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1.5 text-sm">
          Day
          <select className={fieldClass} value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {WEEKDAYS.map((w, i) => (
              <option key={w} value={i}>
                {anchor ? addDays(anchor, i).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }) : w}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          Start
          <select className={fieldClass} value={start} onChange={(e) => setStart(Number(e.target.value))}>
            {START_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {formatHour(h)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          Length
          <select className={fieldClass} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {formatDuration(d)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button type="submit" className="mt-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/30 transition-opacity hover:opacity-90">
        Add to schedule
      </button>
    </form>
  )
}

export function SessionDetailDialog({
  session,
  onClose,
  anchor,
}: {
  session: Session | null
  onClose: () => void
  anchor: Date | null
}) {
  const { removeSession, timer, setFocusMode } = useAthena()
  const date = session && anchor ? addDays(anchor, session.day) : null

  return (
    <Modal open={!!session} onClose={onClose} title={session?.title ?? 'Session'}>
      {session && (
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted p-3">
            <SubjectIcon subject={session.subject} className="size-6" />
            <div className="flex flex-col text-sm">
              <span className="font-medium">{SUBJECTS[session.subject].label}</span>
              <span className="text-muted-foreground">
                {date?.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} · {formatHour(session.start)}
                {' – '}
                {formatHour(session.start + session.duration)} ({formatDuration(session.duration)})
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                timer.setLabel(session.title)
                if (!timer.running) timer.toggle()
                setFocusMode(true)
                onClose()
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/30 hover:opacity-90"
            >
              <Play className="size-4" aria-hidden="true" />
              Start focus session
            </button>
            <button
              type="button"
              onClick={() => {
                removeSession(session.id)
                onClose()
              }}
              className="flex items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm text-destructive hover:bg-muted"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
