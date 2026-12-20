'use client'

import { Clock, Pause, Play, RotateCcw, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatClock, formatDuration } from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { Panel } from './primitives'

export function TimerControls({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const { timer } = useAthena()
  const btn = cn(
    'flex items-center justify-center rounded-full border border-border bg-muted text-foreground transition-colors hover:border-primary/60 hover:bg-secondary',
    size === 'lg' ? 'size-14' : 'size-11',
  )
  const icon = size === 'lg' ? 'size-5' : 'size-4'
  return (
    <div className="flex items-center justify-center gap-4">
      <button type="button" onClick={timer.toggle} className={cn(btn, timer.running && 'border-primary bg-secondary')}>
        {timer.running ? <Pause className={icon} aria-hidden="true" /> : <Play className={icon} aria-hidden="true" />}
        <span className="sr-only">{timer.running ? 'Pause timer' : 'Start timer'}</span>
      </button>
      <button type="button" onClick={timer.stop} className={btn}>
        <Square className={cn(icon, 'fill-current')} aria-hidden="true" />
        <span className="sr-only">Stop timer</span>
      </button>
      <button type="button" onClick={timer.reset} className={btn}>
        <RotateCcw className={icon} aria-hidden="true" />
        <span className="sr-only">Reset timer</span>
      </button>
    </div>
  )
}

export function TimerCard() {
  const { timer } = useAthena()
  const progress = Math.min(1, timer.elapsed / timer.goal)

  return (
    <Panel id="timesee" className="relative flex scroll-mt-4 flex-col gap-4 overflow-hidden p-5">
      <div className="flex items-center gap-2">
        <Clock className="size-5 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-base font-medium">Timesee</h2>
        {timer.running && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-success">
            <span className="size-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" />
            Live
          </span>
        )}
      </div>
      <p className="text-center glow-text font-serif text-5xl leading-none xl:text-6xl tabular-nums tracking-tight" aria-live="off">
        {formatClock(timer.elapsed)}
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Goal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <div className="luxe h-full rounded-full transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
      </div>
      <TimerControls />
      <span className="mx-auto flex max-w-full items-center gap-2 truncate rounded-full border border-border bg-muted px-3 py-1 text-xs text-muted-foreground">
        <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
        <span className="truncate">
          {timer.label} • {formatDuration(timer.goal / 3600)} goal
        </span>
      </span>
    </Panel>
  )
}
