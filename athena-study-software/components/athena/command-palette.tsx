'use client'

import { useMemo, useState } from 'react'
import { CalendarDays, Check, CornerDownLeft, Moon, Search, Sparkles, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatHour } from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { SubjectIcon } from './primitives'

type Item = { id: string; group: string; label: string; hint?: string; icon: React.ReactNode; run: () => void }

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function CommandPalette() {
  const { paletteOpen } = useAthena()
  if (!paletteOpen) return null
  return <PaletteBody />
}

function PaletteBody() {
  const { setPaletteOpen, sessions, tasks, toggleTask, openAi, setFocusMode, toggleTheme, theme } = useAthena()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const close = () => setPaletteOpen(false)

  const items = useMemo<Item[]>(() => {
    const scroll = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    const actions: Item[] = [
      { id: 'ai', group: 'Actions', label: 'Ask Athena AI', icon: <Sparkles className="size-4 text-primary" />, run: () => openAi() },
      { id: 'focus', group: 'Actions', label: 'Enter Focus Mode', icon: <Target className="size-4 text-primary" />, run: () => setFocusMode(true) },
      { id: 'sched', group: 'Actions', label: 'Go to Scheduler', icon: <CalendarDays className="size-4 text-muted-foreground" />, run: scroll('scheduler') },
      { id: 'theme', group: 'Actions', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, icon: <Moon className="size-4 text-muted-foreground" />, run: toggleTheme },
    ]
    const sessionItems: Item[] = sessions
      .filter((s) => s.weekOffset === 0)
      .map((s) => ({
        id: s.id,
        group: 'Sessions this week',
        label: s.title,
        hint: `${WEEKDAYS[s.day]} · ${formatHour(s.start)}`,
        icon: <SubjectIcon subject={s.subject} />,
        run: scroll('scheduler'),
      }))
    const taskItems: Item[] = tasks.map((t) => ({
      id: t.id,
      group: 'Tasks',
      label: t.title,
      hint: t.done ? 'Done' : `Mark done · ${t.due}`,
      icon: <Check className={cn('size-4', t.done ? 'text-success' : 'text-muted-foreground')} />,
      run: () => toggleTask(t.id),
    }))
    const all = [...actions, ...sessionItems, ...taskItems]
    const q = query.trim().toLowerCase()
    const filtered = q ? all.filter((i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)) : all
    if (q) {
      filtered.push({
        id: 'ask',
        group: 'Athena AI',
        label: `Ask Athena: "${query.trim()}"`,
        icon: <Sparkles className="size-4 text-primary" />,
        run: () => openAi(query.trim()),
      })
    }
    return filtered
  }, [query, sessions, tasks, theme, openAi, setFocusMode, toggleTheme, toggleTask])

  const active = Math.min(index, items.length - 1)
  const run = (item?: Item) => {
    if (!item) return
    item.run()
    close()
  }

  let lastGroup = ''

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-background/60 px-4 pt-[12vh] backdrop-blur-sm animate-in fade-in-0">
      <button type="button" aria-label="Close search" className="absolute inset-0 cursor-default" onClick={close} />
      <div role="dialog" aria-modal="true" aria-label="Search" className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl shadow-primary/20 animate-in zoom-in-95">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 text-muted-foreground" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIndex((i) => Math.min(i + 1, items.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIndex((i) => Math.max(i - 1, 0))
              } else if (e.key === 'Enter') {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                e.preventDefault()
                run(items[active])
              }
            }}
            placeholder="Search sessions, tasks, or ask Athena..."
            aria-label="Search"
            className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border px-1.5 text-xs text-muted-foreground">esc</kbd>
        </div>
        <ul className="scrollbar-thin max-h-80 overflow-y-auto p-2" role="listbox" aria-label="Results">
          {items.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null
            lastGroup = item.group
            return (
              <li key={item.id} role="none">
                {header && <p className="px-2 pb-1 pt-2 text-xs text-muted-foreground">{header}</p>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => run(item)}
                  className={cn('flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm', i === active && 'bg-secondary')}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="text-xs text-muted-foreground">{item.hint}</span>}
                  {i === active && <CornerDownLeft className="size-3.5 text-muted-foreground" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
          {items.length === 0 && <li className="px-2 py-6 text-center text-sm text-muted-foreground">No results</li>}
        </ul>
      </div>
    </div>
  )
}
