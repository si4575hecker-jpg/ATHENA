'use client'

import { useEffect, useState } from 'react'
import { Maximize, Minimize, X } from 'lucide-react'
import { formatClock } from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { TimerControls } from './timer-card'

const QUOTES = [
  'Wisdom begins in wonder.',
  'Small steps, every single day.',
  'Deep work is a superpower.',
  'You do not rise to your goals. You fall to your systems.',
]

export function FocusMode() {
  const { focusMode, setFocusMode, timer, tasks } = useAthena()
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [quote, setQuote] = useState(QUOTES[0])

  useEffect(() => {
    if (!focusMode) return
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)])
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setFocusMode(false)
      if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') {
        e.preventDefault()
        timer.toggle()
      }
    }
    const onFs = () => setIsFullscreen(!!document.fullscreenElement)
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [focusMode, setFocusMode, timer])

  useEffect(() => {
    document.title = focusMode ? `${formatClock(timer.elapsed)} · Focus — Athena` : 'Athena — Study. Plan. Achieve.'
  }, [focusMode, timer.elapsed])

  if (!focusMode) return null

  const next = tasks.find((t) => !t.done)
  const progress = Math.min(1, timer.elapsed / timer.goal)

  const exit = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    setFocusMode(false)
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Focus mode" className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-10 bg-background px-6 animate-in fade-in-0 duration-500">
      <div className="absolute right-4 top-4 flex gap-2">
        <button
          type="button"
          onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())}
          className="glass flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground"
        >
          {isFullscreen ? <Minimize className="size-4" aria-hidden="true" /> : <Maximize className="size-4" aria-hidden="true" />}
          <span className="sr-only">{isFullscreen ? 'Exit full screen' : 'Full screen'}</span>
        </button>
        <button type="button" onClick={exit} className="glass flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground">
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">Exit focus mode</span>
        </button>
      </div>

      <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{timer.label}</p>

      <div className="relative flex items-center justify-center">
        <svg viewBox="0 0 400 400" className="size-[min(80vw,26rem)] -rotate-90" aria-hidden="true">
          <circle cx="200" cy="200" r="190" fill="none" stroke="var(--muted)" strokeWidth="2" />
          <circle
            cx="200"
            cy="200"
            r="190"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 190}
            strokeDashoffset={2 * Math.PI * 190 * (1 - progress)}
            style={{ filter: 'drop-shadow(0 0 10px var(--primary))' }}
            className="transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <span className="absolute font-serif text-6xl tabular-nums sm:text-8xl">{formatClock(timer.elapsed)}</span>
      </div>

      <TimerControls size="lg" />

      <div className="flex flex-col items-center gap-2 text-center">
        {next && (
          <p className="text-sm text-muted-foreground">
            Up next: <span className="text-foreground">{next.title}</span>
          </p>
        )}
        <p className="font-serif text-2xl italic text-muted-foreground text-balance">{quote}</p>
        <p className="pt-2 text-xs text-muted-foreground">Space to pause · Esc to leave</p>
      </div>
    </div>
  )
}
