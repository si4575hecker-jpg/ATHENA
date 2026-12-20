'use client'

import { useMemo } from 'react'
import { ArrowRight, ArrowUp, ChartColumn, Clock, Flame, Sparkles, Target } from 'lucide-react'
import { DAILY_FOCUS_TREND, SUBJECTS, type SubjectId } from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { Panel } from './primitives'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const BREAKDOWN_SUBJECTS: SubjectId[] = ['math', 'physics', 'chemistry', 'biology', 'english']

function Ring({ value, size = 88, stroke = 9 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        className="transition-[stroke-dashoffset] duration-1000"
        style={{ filter: 'drop-shadow(0 0 6px var(--primary))' }}
      />
    </svg>
  )
}

function Sparkline({ values }: { values: number[] }) {
  const w = 240
  const h = 64
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 12) + 6, h - 8 - ((v - min) / (max - min || 1)) * (h - 16)] as const)
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z`
  return (
    <figure className="flex min-w-0 flex-1 flex-col gap-1">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" preserveAspectRatio="none" role="img" aria-label={`Daily planned study hours: ${values.map((v, i) => `${DAYS[i]} ${v}h`).join(', ')}`}>
        <defs>
          <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#spark-fill)" />
        <path d={line} fill="none" stroke="var(--primary)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="var(--foreground)" stroke="var(--primary)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <figcaption className="flex justify-between text-[11px] text-muted-foreground" aria-hidden="true">
        {DAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </figcaption>
    </figure>
  )
}

export function AnalyticsCard() {
  const { sessions, timer } = useAthena()
  const daily = useMemo(
    () => DAYS.map((_, i) => sessions.filter((s) => s.weekOffset === 0 && s.day === i).reduce((sum, s) => sum + s.duration, 0)),
    [sessions],
  )
  const total = daily.reduce((a, b) => a + b, 0) + timer.elapsed / 3600
  const focus = DAILY_FOCUS_TREND[DAILY_FOCUS_TREND.length - 1]

  return (
    <Panel id="analytics" className="flex h-full scroll-mt-4 flex-col gap-4 p-5 2xl:flex-row 2xl:items-stretch">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center gap-2">
          <ChartColumn className="size-5 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-base font-medium">Analytics</h2>
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            This week <ArrowRight className="size-3" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative flex shrink-0 items-center justify-center">
            <Ring value={focus / 100} />
            <Target className="absolute size-5 text-primary" aria-hidden="true" />
          </div>
          <div className="flex shrink-0 flex-col">
            <span className="text-xs text-muted-foreground">Focus Score</span>
            <span className="font-serif text-4xl leading-none">{focus}%</span>
            <span className="mt-1 flex items-center gap-0.5 text-xs text-success">
              <ArrowUp className="size-3" aria-hidden="true" />
              6%
            </span>
          </div>
          <Sparkline values={daily} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 2xl:w-80 2xl:border-l 2xl:border-t-0 2xl:pl-5 2xl:pt-0">
        <div className="flex flex-col justify-center gap-1">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            Study Time
          </span>
          <span className="font-serif text-4xl leading-none tabular-nums">{total.toFixed(1)} h</span>
          <span className="flex items-center gap-0.5 text-xs text-success">
            <ArrowUp className="size-3" aria-hidden="true" />
            12% vs last week
          </span>
        </div>
        <div className="flex flex-col justify-center gap-1">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Study Streak
          </span>
          <span className="font-serif text-4xl leading-none">24 days</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Flame className="size-3 text-accent" aria-hidden="true" />
            Best: 30
          </span>
        </div>
      </div>
    </Panel>
  )
}

export function SubjectBreakdown() {
  const { sessions } = useAthena()
  const data = useMemo(() => {
    const hours = BREAKDOWN_SUBJECTS.map((id) => ({
      id,
      hours: sessions.filter((s) => s.weekOffset === 0 && s.subject === id).reduce((sum, s) => sum + s.duration, 0),
    })).filter((d) => d.hours > 0)
    const total = hours.reduce((sum, d) => sum + d.hours, 0) || 1
    return hours.map((d) => ({ ...d, pct: d.hours / total }))
  }, [sessions])

  const size = 96
  const stroke = 14
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <Panel className="flex flex-col gap-4 p-5">
      <h2 className="text-base font-medium">Subject Breakdown</h2>
      <div className="flex items-center gap-5">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90" aria-hidden="true">
          {data.map((d) => {
            const len = d.pct * c
            const el = (
              <circle
                key={d.id}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={SUBJECTS[d.id].color}
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
                strokeDashoffset={-offset}
              />
            )
            offset += len
            return el
          })}
        </svg>
        <ul className="flex flex-1 flex-col gap-1.5 text-sm">
          {data.map((d) => (
            <li key={d.id} className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ backgroundColor: SUBJECTS[d.id].color }} aria-hidden="true" />
              <span className="flex-1">{SUBJECTS[d.id].label}</span>
              <span className="tabular-nums text-muted-foreground">{Math.round(d.pct * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

export function AiCard() {
  const { openAi } = useAthena()
  return (
    <Panel className="relative flex flex-col gap-3 overflow-hidden p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="size-5 text-primary" aria-hidden="true" />
        <h2 className="text-base font-medium">Athena AI</h2>
      </div>
      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">Your study plan for tomorrow is ready. Want me to show it?</p>
      <button
        type="button"
        onClick={() => openAi("Show me my study plan for tomorrow and tell me what to prioritise.")}
        className="mt-auto flex w-fit items-center gap-2 rounded-full border border-primary/60 bg-secondary px-4 py-2 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground"
      >
        View Plan <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </Panel>
  )
}
