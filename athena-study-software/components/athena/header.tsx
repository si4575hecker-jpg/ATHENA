'use client'

import { useState } from 'react'
import { Bell, ChevronRight, Moon, Search, Sparkles, Sun, Target } from 'lucide-react'
import { useAthena } from './athena-provider'
import { AthenaLogo } from './sidebar'

const NOTIFICATIONS = [
  { id: 1, text: 'Mock Test starts at 7 PM today', time: '2h' },
  { id: 2, text: 'You hit a 24-day study streak', time: '5h' },
  { id: 3, text: 'Chemistry Notes are due tomorrow', time: '1d' },
]

function greetingFor(date: Date | null) {
  if (!date) return 'Welcome back,'
  const h = date.getHours()
  if (h < 12) return 'Good morning,'
  if (h < 18) return 'Good afternoon,'
  return 'Good evening,'
}

export function Header() {
  const { today, theme, toggleTheme, setPaletteOpen, openAi, setFocusMode } = useAthena()
  const [notifOpen, setNotifOpen] = useState(false)
  const [unread, setUnread] = useState(true)

  const iconBtn =
    'glass relative flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground'

  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex items-center justify-between lg:hidden">
        <AthenaLogo />
        <button type="button" onClick={() => setFocusMode(true)} className={iconBtn}>
          <Target className="size-4" aria-hidden="true" />
          <span className="sr-only">Enter focus mode</span>
        </button>
      </div>

      <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-700">
        <p className="font-serif text-2xl text-muted-foreground md:text-3xl">{greetingFor(today)}</p>
        <h1 className="text-luminous font-serif text-4xl leading-tight text-balance md:text-5xl">
          {"Let's make this week "}
          <span className="relative inline-block">
            count.
            <svg aria-hidden="true" viewBox="0 0 120 12" className="absolute -bottom-2 left-0 w-full text-primary drop-shadow-[0_0_6px_var(--primary)]" preserveAspectRatio="none">
              <path d="M2 9 C 30 2, 80 2, 118 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
        </h1>
      </div>

      <div className="flex flex-col gap-3 lg:items-end">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="glass flex h-10 flex-1 items-center gap-2 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:text-foreground lg:w-72 lg:flex-none"
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="flex-1 text-left">Search anything...</span>
            <kbd className="hidden rounded border border-border px-1.5 text-xs sm:inline">⌘ K</kbd>
          </button>
          <button type="button" onClick={toggleTheme} className={iconBtn}>
            {theme === 'dark' ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
            <span className="sr-only">Switch to {theme === 'dark' ? 'light' : 'dark'} theme</span>
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o)
                setUnread(false)
              }}
              aria-expanded={notifOpen}
              className={iconBtn}
            >
              <Bell className="size-4" aria-hidden="true" />
              {unread && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-primary" aria-hidden="true" />}
              <span className="sr-only">Notifications</span>
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-12 z-40 w-72 rounded-xl border border-border bg-popover p-2 shadow-2xl animate-in fade-in-0 zoom-in-95">
                <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Notifications</p>
                <ul>
                  {NOTIFICATIONS.map((n) => (
                    <li key={n.id} className="flex items-start justify-between gap-3 rounded-lg px-2 py-2 text-sm hover:bg-muted">
                      <span>{n.text}</span>
                      <span className="text-xs text-muted-foreground">{n.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-serif text-lg text-primary-foreground"
            aria-label="Your profile"
            role="img"
          >
            A
          </span>
        </div>

        <button
          type="button"
          onClick={() => openAi('My Physics exam is in 8 days. Plan a revision schedule for me and add the sessions to my scheduler.')}
          className="glass group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:border-primary/60 lg:w-80"
        >
          <Sparkles className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="flex flex-1 flex-col">
            <span className="text-sm font-medium">Your Physics exam is in 8 days.</span>
            <span className="text-xs text-muted-foreground">Shall we plan a revision schedule?</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
