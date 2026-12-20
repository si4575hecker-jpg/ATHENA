'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  INITIAL_SESSIONS,
  INITIAL_TASKS,
  startOfWeek,
  type Priority,
  type Session,
  type Task,
} from '@/lib/athena-data'

type NewSession = Omit<Session, 'id'>

type AthenaState = {
  today: Date | null
  weekStart: Date | null
  sessions: Session[]
  addSessions: (sessions: NewSession[]) => void
  removeSession: (id: string) => void
  tasks: Task[]
  addTask: (title: string, priority: Priority, due: string) => void
  toggleTask: (id: string) => void
  timer: {
    elapsed: number
    running: boolean
    goal: number
    label: string
    toggle: () => void
    stop: () => void
    reset: () => void
    setLabel: (label: string) => void
  }
  theme: 'dark' | 'light'
  toggleTheme: () => void
  aiOpen: boolean
  aiPrompt: string | null
  openAi: (prompt?: string) => void
  closeAi: () => void
  paletteOpen: boolean
  setPaletteOpen: (open: boolean) => void
  focusMode: boolean
  setFocusMode: (on: boolean) => void
}

const AthenaContext = createContext<AthenaState | null>(null)

let idCounter = 0
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(idCounter++).toString(36)}`

export function AthenaProvider({ children }: { children: React.ReactNode }) {
  const [today, setToday] = useState<Date | null>(null)
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS)
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [aiOpen, setAiOpen] = useState(false)
  const [aiPrompt, setAiPrompt] = useState<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [focusMode, setFocusMode] = useState(false)

  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [label, setLabel] = useState('Focus Session')
  const baseRef = useRef(0)
  const startedAtRef = useRef<number | null>(null)

  useEffect(() => {
    setToday(new Date())
  }, [])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      if (startedAtRef.current === null) return
      setElapsed(baseRef.current + (Date.now() - startedAtRef.current) / 1000)
    }, 250)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggle = useCallback(() => {
    setRunning((isRunning) => {
      if (isRunning) {
        if (startedAtRef.current !== null) {
          baseRef.current += (Date.now() - startedAtRef.current) / 1000
        }
        startedAtRef.current = null
        setElapsed(baseRef.current)
        return false
      }
      startedAtRef.current = Date.now()
      return true
    })
  }, [])

  const stop = useCallback(() => {
    if (startedAtRef.current !== null) {
      baseRef.current += (Date.now() - startedAtRef.current) / 1000
    }
    startedAtRef.current = null
    setElapsed(baseRef.current)
    setRunning(false)
  }, [])

  const reset = useCallback(() => {
    baseRef.current = 0
    startedAtRef.current = running ? Date.now() : null
    setElapsed(0)
  }, [running])

  const addSessions = useCallback((items: NewSession[]) => {
    setSessions((prev) => [...prev, ...items.map((s) => ({ ...s, id: newId('s') }))])
  }, [])

  const removeSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const addTask = useCallback((title: string, priority: Priority, due: string) => {
    setTasks((prev) => [...prev, { id: newId('t'), title, priority, due, done: false }])
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }, [])

  const openAi = useCallback((prompt?: string) => {
    setAiPrompt(prompt ?? null)
    setAiOpen(true)
  }, [])

  const value = useMemo<AthenaState>(
    () => ({
      today,
      weekStart: today ? startOfWeek(today) : null,
      sessions,
      addSessions,
      removeSession,
      tasks,
      addTask,
      toggleTask,
      timer: { elapsed, running, goal: 2 * 3600, label, toggle, stop, reset, setLabel },
      theme,
      toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
      aiOpen,
      aiPrompt,
      openAi,
      closeAi: () => {
        setAiOpen(false)
        setAiPrompt(null)
      },
      paletteOpen,
      setPaletteOpen,
      focusMode,
      setFocusMode,
    }),
    [today, sessions, addSessions, removeSession, tasks, addTask, toggleTask, elapsed, running, label, toggle, stop, reset, theme, aiOpen, aiPrompt, openAi, paletteOpen, focusMode],
  )

  return <AthenaContext.Provider value={value}>{children}</AthenaContext.Provider>
}

export function useAthena() {
  const ctx = useContext(AthenaContext)
  if (!ctx) throw new Error('useAthena must be used inside AthenaProvider')
  return ctx
}
