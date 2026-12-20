'use client'

import { useMemo, useState } from 'react'
import { CalendarDays, CalendarPlus, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  END_HOUR,
  START_HOUR,
  SUBJECTS,
  addDays,
  formatDuration,
  formatHour,
  sameDay,
  startOfWeek,
  type Session,
} from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { Panel, SubjectIcon } from './primitives'
import { AddSessionDialog, SessionDetailDialog, type SessionDraft } from './session-dialogs'

const HOUR_PX = 44
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
type View = 'week' | 'month' | 'day'

const monthDay = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function Scheduler() {
  const { today, weekStart, sessions } = useAthena()
  const [view, setView] = useState<View>('week')
  const [weekOffset, setWeekOffset] = useState(0)
  const [dayIndex, setDayIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState<SessionDraft | null>(null)
  const [selected, setSelected] = useState<Session | null>(null)

  const todayIndex = today ? (today.getDay() + 6) % 7 : 0
  const activeDay = dayIndex ?? todayIndex
  const anchor = weekStart ? addDays(weekStart, weekOffset * 7) : null

  const shift = (dir: -1 | 1) => {
    if (view === 'week') setWeekOffset((w) => w + dir)
    else if (view === 'day') {
      const next = activeDay + dir
      if (next < 0) {
        setWeekOffset((w) => w - 1)
        setDayIndex(6)
      } else if (next > 6) {
        setWeekOffset((w) => w + 1)
        setDayIndex(0)
      } else setDayIndex(next)
    } else if (anchor && weekStart) {
      const mid = addDays(anchor, 3)
      const target = new Date(mid.getFullYear(), mid.getMonth() + dir, 8)
      setWeekOffset(Math.round((startOfWeek(target).getTime() - weekStart.getTime()) / (7 * 864e5)))
    }
  }

  const goToday = () => {
    setWeekOffset(0)
    setDayIndex(null)
  }

  const rangeLabel = (() => {
    if (!anchor) return '—'
    if (view === 'month') return addDays(anchor, 3).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (view === 'day') return addDays(anchor, activeDay).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    return `${monthDay(anchor)} – ${monthDay(addDays(anchor, 6))}, ${addDays(anchor, 6).getFullYear()}`
  })()

  const weekSessions = useMemo(() => sessions.filter((s) => s.weekOffset === weekOffset), [sessions, weekOffset])
  const days = view === 'day' ? [activeDay] : [0, 1, 2, 3, 4, 5, 6]

  return (
    <Panel id="scheduler" className="flex min-w-0 scroll-mt-4 flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-5 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-base font-medium">Scheduler</h2>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted px-1 sm:mx-auto">
          <button type="button" onClick={() => shift(-1)} className="rounded p-1.5 text-muted-foreground hover:text-foreground">
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="sr-only">Previous</span>
          </button>
          <button type="button" onClick={goToday} className="flex items-center gap-1 px-2 py-1 text-sm tabular-nums" title="Jump to today">
            {rangeLabel}
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => shift(1)} className="rounded p-1.5 text-muted-foreground hover:text-foreground">
            <ChevronRight className="size-4" aria-hidden="true" />
            <span className="sr-only">Next</span>
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <div role="tablist" aria-label="Calendar view" className="flex rounded-lg border border-border bg-muted p-0.5">
            {(['week', 'month', 'day'] as const).map((v) => (
              <button
                key={v}
                role="tab"
                type="button"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={cn(
                  'rounded-md px-3 py-1 text-sm capitalize transition-colors',
                  view === v ? 'luxe' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setDraft({ weekOffset, day: view === 'day' ? activeDay : todayIndex, start: 16 })}
            className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground transition-colors hover:text-foreground"
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            <span className="sr-only">Add study session</span>
          </button>
        </div>
      </div>

      {view === 'month' && anchor && weekStart ? (
        <MonthGrid
          anchor={anchor}
          weekStart={weekStart}
          today={today}
          onPick={(offset, day) => {
            setWeekOffset(offset)
            setDayIndex(day)
            setView('day')
          }}
        />
      ) : (
        <div className="scrollbar-thin max-h-[34rem] overflow-auto">
          <div
            className="grid min-w-[38rem]"
            style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))`, minWidth: view === 'day' ? 'auto' : undefined }}
          >
            <div className="sticky top-0 z-20 flex items-center border-b border-border bg-popover/55 px-2 text-sm text-muted-foreground backdrop-blur-xl">
              Time
            </div>
            {days.map((d) => {
              const date = anchor ? addDays(anchor, d) : null
              const isToday = !!(date && today && sameDay(date, today))
              return (
                <div
                  key={d}
                  className={cn(
                    'sticky top-0 z-20 flex flex-col items-center gap-0.5 border-b border-l border-border bg-popover/55 py-2 backdrop-blur',
                    isToday && 'bg-secondary',
                  )}
                >
                  <span className="text-sm font-medium">{WEEKDAYS[d]}</span>
                  {isToday && date ? (
                    <span className="flex size-6 items-center justify-center luxe rounded-full text-xs">
                      {date.getDate()}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">{date ? monthDay(date) : ''}</span>
                  )}
                </div>
              )
            })}

            <div className="relative" style={{ height: HOURS.length * HOUR_PX }}>
              {HOURS.filter((h) => h % 2 === 0).map((h) => (
                <span
                  key={h}
                  className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground"
                  style={{ top: (h - START_HOUR) * HOUR_PX + 8 }}
                >
                  {formatHour(h)}
                </span>
              ))}
            </div>

            {days.map((d) => {
              const date = anchor ? addDays(anchor, d) : null
              const isToday = !!(date && today && sameDay(date, today))
              const daySessions = weekSessions.filter((s) => s.day === d)
              const nowHour = today && isToday ? new Date().getHours() + new Date().getMinutes() / 60 : null
              return (
                <div
                  key={d}
                  className={cn('relative cursor-copy border-l border-border', isToday && 'bg-secondary/40')}
                  style={{
                    height: HOURS.length * HOUR_PX,
                    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${HOUR_PX * 2 - 1}px, var(--border) ${HOUR_PX * 2 - 1}px, var(--border) ${HOUR_PX * 2}px)`,
                    backgroundPosition: '0 8px',
                  }}
                  onClick={(e) => {
                    const y = e.clientY - e.currentTarget.getBoundingClientRect().top
                    const start = Math.min(END_HOUR - 1, START_HOUR + Math.floor((y / HOUR_PX) * 2) / 2)
                    setDraft({ weekOffset, day: d, start })
                  }}
                >
                  {nowHour !== null && nowHour >= START_HOUR && nowHour <= END_HOUR && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 z-10 h-px bg-accent"
                      style={{ top: (nowHour - START_HOUR) * HOUR_PX }}
                    >
                      <span className="absolute -left-1 -top-1 size-2 rounded-full bg-accent" />
                    </div>
                  )}
                  {daySessions.map((s) => (
                    <SessionBlock key={s.id} session={s} onSelect={() => setSelected(s)} wide={view === 'day'} />
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <AddSessionDialog draft={draft} onClose={() => setDraft(null)} anchor={anchor} />
      <SessionDetailDialog session={selected} onClose={() => setSelected(null)} anchor={anchor} />
    </Panel>
  )
}

function SessionBlock({ session, onSelect, wide }: { session: Session; onSelect: () => void; wide: boolean }) {
  const color = SUBJECTS[session.subject].color
  const highlighted = session.subject === 'test'
  return (
    <button
      type="button"
      title={`${session.title} · ${formatHour(session.start)} · ${formatDuration(session.duration)}`}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      className={cn(
        'group @container absolute inset-x-1 z-10 flex items-start gap-1.5 overflow-hidden rounded-lg border px-1.5 py-1.5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ring',
      )}
      style={{
        top: (session.start - START_HOUR) * HOUR_PX + 2,
        height: session.duration * HOUR_PX - 4,
        borderColor: `color-mix(in oklch, ${color} ${highlighted ? 75 : 32}%, transparent)`,
        backgroundImage: `linear-gradient(180deg, color-mix(in oklch, ${color} ${highlighted ? 55 : 24}%, transparent), color-mix(in oklch, ${color} ${highlighted ? 30 : 8}%, transparent))`,
        boxShadow: `inset 0 1px 0 oklch(1 0 0 / 0.14)${highlighted ? `, 0 0 28px -4px color-mix(in oklch, ${color} 70%, transparent)` : ''}`,
        backdropFilter: 'blur(8px)',
      }}
    >
      <SubjectIcon subject={session.subject} className={cn('mt-0.5 hidden size-3.5 shrink-0 @[6.5rem]:block', highlighted && 'text-foreground!')} />
      <span className="flex min-w-0 flex-col">
        <span className={cn('text-[11px] font-medium leading-tight hyphens-auto', wide ? 'truncate' : 'line-clamp-2')} lang="en">
          {session.title}
        </span>
        {(wide || session.duration > 1 || session.title.length <= 10) && (
          <span className="text-[11px] leading-tight text-muted-foreground">
            {wide ? `${formatHour(session.start)} · ` : ''}
            {formatDuration(session.duration)}
          </span>
        )}
      </span>
    </button>
  )
}

function MonthGrid({
  anchor,
  weekStart,
  today,
  onPick,
}: {
  anchor: Date
  weekStart: Date
  today: Date | null
  onPick: (weekOffset: number, day: number) => void
}) {
  const { sessions } = useAthena()
  const mid = addDays(anchor, 3)
  const monthStart = new Date(mid.getFullYear(), mid.getMonth(), 1)
  const month = monthStart.getMonth()
  const gridStart = startOfWeek(monthStart)

  return (
    <div className="p-3">
      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((w) => (
          <span key={w} className="px-1 text-xs text-muted-foreground">
            {w}
          </span>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const date = addDays(gridStart, i)
          const offset = Math.round((startOfWeek(date).getTime() - weekStart.getTime()) / (7 * 864e5))
          const day = (date.getDay() + 6) % 7
          const items = sessions.filter((s) => s.weekOffset === offset && s.day === day)
          const isToday = !!today && sameDay(date, today)
          const hours = items.reduce((sum, s) => sum + s.duration, 0)
          return (
            <button
              key={i}
              type="button"
              onClick={() => onPick(offset, day)}
              className={cn(
                'flex min-h-20 flex-col gap-1 rounded-lg border border-border p-2 text-left transition-colors hover:border-primary/60',
                date.getMonth() !== month && 'opacity-40',
                isToday && 'bg-secondary',
              )}
            >
              <span className={cn('text-xs', isToday && 'font-semibold text-primary')}>{date.getDate()}</span>
              {items.length > 0 && (
                <>
                  <span className="flex flex-wrap gap-1" aria-hidden="true">
                    {items.slice(0, 4).map((s) => (
                      <span key={s.id} className="size-1.5 rounded-full" style={{ backgroundColor: SUBJECTS[s.subject].color }} />
                    ))}
                  </span>
                  <span className="mt-auto text-[11px] text-muted-foreground">{formatDuration(hours)} planned</span>
                </>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
