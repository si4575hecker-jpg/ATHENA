'use client'

import { useState } from 'react'
import {
  CalendarDays,
  ChartColumn,
  ChevronRight,
  LayoutDashboard,
  ListChecks,
  Settings,
  Sparkle,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAthena } from './athena-provider'

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'scheduler', label: 'Scheduler', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks', icon: ListChecks },
  { id: 'timesee', label: 'Timesee', icon: Timer },
  { id: 'analytics', label: 'Analytics', icon: ChartColumn },
] as const

export function AthenaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Sparkle className="size-9 fill-primary/30 text-primary" strokeWidth={1.25} aria-hidden="true" />
      {!compact && (
        <div className="flex flex-col">
          <span className="font-serif text-2xl leading-none tracking-[0.2em]">ATHENA</span>
          <span className="mt-1 text-xs text-muted-foreground">Study. Plan. Achieve.</span>
        </div>
      )}
    </div>
  )
}

export function Sidebar() {
  const { openAi, setFocusMode } = useAthena()
  const [active, setActive] = useState<string>('scheduler')

  const go = (id: string) => {
    setActive(id)
    if (id === 'dashboard') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const itemClass = (isActive: boolean) =>
    cn(
      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
      isActive
        ? 'bg-secondary text-foreground shadow-[inset_0_0_0_1px_var(--primary)]'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
    )

  return (
    <aside className="glass sticky top-4 hidden h-[calc(100dvh-2rem)] w-52 shrink-0 xl:w-60 flex-col rounded-2xl p-4 lg:flex">
      <div className="px-2 pb-8 pt-2">
        <AthenaLogo />
      </div>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => go(id)} className={itemClass(active === id)} aria-current={active === id ? 'page' : undefined}>
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </button>
        ))}
        <button type="button" onClick={() => openAi()} className={itemClass(false)}>
          <Sparkles className="size-5" aria-hidden="true" />
          Athena AI
        </button>
        <div className="my-3 h-px bg-border" />
        <button type="button" onClick={() => setActive('settings')} className={itemClass(active === 'settings')}>
          <Settings className="size-5" aria-hidden="true" />
          Settings
        </button>
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setFocusMode(true)}
          className="group flex items-center gap-3 rounded-xl border border-border bg-muted p-3 text-left transition-colors hover:border-primary/60"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
            <Target className="size-4 text-primary" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-medium">Focus Mode</span>
            <span className="text-xs leading-snug text-muted-foreground">Block distractions. Unlock your potential.</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted px-3 py-2.5 text-sm text-muted-foreground">
          <span className="size-2 rounded-full bg-success" aria-hidden="true" />
          Online
        </div>
      </div>
    </aside>
  )
}
