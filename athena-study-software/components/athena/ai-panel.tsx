'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from 'ai/ui'
import { ArrowUp, CalendarCheck, ListPlus, Sparkles, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUBJECTS, addDays, formatDuration, formatHour, startOfWeek, toISODate, type Priority, type SubjectId } from '@/lib/athena-data'
import { useAthena } from './athena-provider'

const SUGGESTIONS = [
  'Plan my Physics revision for the next 8 days',
  'What should I focus on today?',
  'Quiz me on organic chemistry',
  'Make tomorrow lighter, I have a match',
]

type SessionInput = { date: string; start: number; duration: number; subject: SubjectId; title: string }

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((chunk, i) =>
        chunk.startsWith('**') && chunk.endsWith('**') ? <strong key={i}>{chunk.slice(2, -2)}</strong> : <span key={i}>{chunk}</span>,
      )}
    </>
  )
}

export function AiPanel() {
  const { aiOpen, aiPrompt, closeAi, openAi, today, weekStart, sessions, tasks, addSessions, addTask } = useAthena()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const context = useMemo(() => {
    if (!today || !weekStart) return '{}'
    return JSON.stringify({
      today: toISODate(today),
      weekday: today.toLocaleDateString('en-US', { weekday: 'long' }),
      upcomingExams: [{ subject: 'Physics', date: toISODate(addDays(today, 8)) }],
      thisWeekSessions: sessions
        .filter((s) => s.weekOffset >= 0 && s.weekOffset <= 2)
        .map((s) => ({ date: toISODate(addDays(weekStart, s.weekOffset * 7 + s.day)), start: s.start, duration: s.duration, subject: s.subject, title: s.title })),
      tasks: tasks.map((t) => ({ title: t.title, priority: t.priority, due: t.due, done: t.done })),
    })
  }, [today, weekStart, sessions, tasks])

  const live = useRef({ context, weekStart, addSessions, addTask })
  live.current = { context, weekStart, addSessions, addTask }

  const transport = useMemo(
    () => new DefaultChatTransport({ api: '/api/chat', body: () => ({ context: live.current.context }) }),
    [],
  )

  const { messages, sendMessage, addToolOutput, status, error } = useChat({
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    onToolCall({ toolCall }) {
      if (toolCall.dynamic) return
      const { weekStart: ws, addSessions: add, addTask: addT } = live.current
      if (toolCall.toolName === 'addStudySessions' && ws) {
        const { sessions: items } = toolCall.input as { sessions: SessionInput[] }
        const mapped = items.flatMap((s) => {
          const date = new Date(`${s.date}T00:00:00`)
          if (Number.isNaN(date.getTime())) return []
          const weekOffset = Math.round((startOfWeek(date).getTime() - ws.getTime()) / (7 * 864e5))
          return [{ weekOffset, day: (date.getDay() + 6) % 7, start: s.start, duration: s.duration, subject: s.subject, title: s.title }]
        })
        add(mapped)
        addToolOutput({ tool: 'addStudySessions', toolCallId: toolCall.toolCallId, output: `Added ${mapped.length} sessions.` })
      } else if (toolCall.toolName === 'addTask') {
        const t = toolCall.input as { title: string; priority: Priority; due: string }
        addT(t.title, t.priority, t.due)
        addToolOutput({ tool: 'addTask', toolCallId: toolCall.toolCallId, output: 'Task added.' })
      }
    },
  })

  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    if (aiOpen && aiPrompt && !busy) {
      sendMessage({ text: aiPrompt })
      openAi()
    }
  }, [aiOpen, aiPrompt, busy, sendMessage, openAi])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!aiOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAi()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aiOpen, closeAi])

  const submit = (text: string) => {
    if (!text.trim() || busy) return
    sendMessage({ text: text.trim() })
    setInput('')
  }

  return (
    <>
      {aiOpen && <button type="button" aria-label="Close Athena AI" onClick={closeAi} className="fixed inset-0 z-40 bg-background/50 backdrop-blur-sm lg:hidden" />}
      <aside
        aria-label="Athena AI"
        aria-hidden={!aiOpen}
        inert={!aiOpen}
        className={cn(
          'glass fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-popover/80! text-popover-foreground transition-transform duration-300',
          aiOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <span className="flex size-9 items-center justify-center rounded-full bg-secondary">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
          </span>
          <div className="flex flex-1 flex-col">
            <h2 className="font-serif text-xl leading-none">Athena AI</h2>
            <span className="text-xs text-muted-foreground">Plans, quizzes and coaching, wired into your schedule</span>
          </div>
          <button type="button" onClick={closeAi} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        <div ref={scrollRef} className="scrollbar-thin flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5" aria-live="polite">
          {messages.length === 0 && (
            <div className="flex flex-col gap-3">
              <p className="font-serif text-2xl leading-snug text-pretty">What are we conquering today?</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ask me to plan revision and I will drop the sessions straight into your scheduler.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => submit(s)}
                    className="rounded-xl border border-border bg-muted px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/60"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={cn('flex flex-col gap-2', m.role === 'user' ? 'items-end' : 'items-start')}>
              {m.parts.map((part, i) => {
                if (part.type === 'text') {
                  return (
                    <div
                      key={i}
                      className={cn(
                        'max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                        m.role === 'user' ? 'luxe rounded-br-md' : 'glass rounded-bl-md',
                      )}
                    >
                      <RichText text={part.text} />
                    </div>
                  )
                }
                if (part.type === 'tool-addStudySessions' && 'input' in part && part.input) {
                  const items = ((part.input as { sessions?: SessionInput[] }).sessions ?? []).filter(Boolean)
                  return (
                    <div key={i} className="w-full rounded-xl border border-primary/40 bg-secondary p-3 text-sm">
                      <p className="mb-2 flex items-center gap-2 font-medium">
                        <CalendarCheck className="size-4 text-primary" aria-hidden="true" />
                        {part.state === 'output-available' ? `Added ${items.length} sessions to your scheduler` : 'Adding sessions...'}
                      </p>
                      <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
                        {items.map((s, j) => (
                          <li key={j} className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full" style={{ backgroundColor: SUBJECTS[s.subject]?.color }} aria-hidden="true" />
                            <span className="flex-1 truncate text-foreground">{s.title}</span>
                            <span>
                              {s.date ? new Date(`${s.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }) : ''}
                              {typeof s.start === 'number' ? ` · ${formatHour(s.start)}` : ''}
                              {typeof s.duration === 'number' ? ` · ${formatDuration(s.duration)}` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                }
                if (part.type === 'tool-addTask' && 'input' in part && part.input) {
                  const t = part.input as { title?: string }
                  return (
                    <div key={i} className="flex items-center gap-2 rounded-xl border border-primary/40 bg-secondary px-3 py-2 text-sm">
                      <ListPlus className="size-4 text-primary" aria-hidden="true" />
                      Added task: {t.title}
                    </div>
                  )
                }
                return null
              })}
            </div>
          ))}

          {status === 'submitted' && (
            <div className="flex items-center gap-1.5 px-1" aria-label="Athena is thinking">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </div>
          )}
          {error && <p className="text-sm text-destructive">Athena couldn&apos;t respond right now. If this keeps happening, publish the app to Vercel so AI Gateway can authenticate.</p>}
        </div>

        <form
          className="border-t border-border p-4"
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-input bg-muted p-2 focus-within:border-primary">
            <label htmlFor="athena-input" className="sr-only">
              Message Athena
            </label>
            <textarea
              id="athena-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return
                  e.preventDefault()
                  submit(input)
                }
              }}
              placeholder="Ask Athena anything..."
              className="max-h-32 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex size-8 shrink-0 items-center justify-center luxe rounded-full transition-opacity disabled:opacity-40"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
              <span className="sr-only">Send</span>
            </button>
          </div>
        </form>
      </aside>
    </>
  )
}
