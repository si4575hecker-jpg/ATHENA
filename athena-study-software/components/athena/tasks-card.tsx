'use client'

import { useState } from 'react'
import { Check, Flame, ListChecks, Moon, Plus, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Priority } from '@/lib/athena-data'
import { useAthena } from './athena-provider'
import { Panel, fieldClass } from './primitives'

const GROUPS: Array<{ id: Priority; label: string; icon: typeof Flame; color: string }> = [
  { id: 'high', label: 'High Priority', icon: Flame, color: 'text-destructive' },
  { id: 'medium', label: 'Medium Priority', icon: Zap, color: 'text-accent' },
  { id: 'low', label: 'Low Priority', icon: Moon, color: 'text-primary' },
]

export function TasksCard() {
  const { tasks, toggleTask, addTask } = useAthena()
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [showDone, setShowDone] = useState(true)

  const visible = showDone ? tasks : tasks.filter((t) => !t.done)
  const remaining = tasks.filter((t) => !t.done).length

  return (
    <Panel id="tasks" className="flex scroll-mt-4 flex-col gap-3 p-5">
      <div className="flex items-center gap-2">
        <ListChecks className="size-5 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-base font-medium">Tasks</h2>
        <span className="text-xs text-muted-foreground">{remaining} left</span>
        <button type="button" onClick={() => setShowDone((s) => !s)} className="ml-auto text-xs text-muted-foreground hover:text-foreground">
          {showDone ? 'Hide done' : 'View all'}
        </button>
        <button
          type="button"
          onClick={() => setAdding((a) => !a)}
          aria-expanded={adding}
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="sr-only">Add task</span>
        </button>
      </div>

      {adding && (
        <form
          className="flex flex-col gap-2 animate-in fade-in-0 slide-in-from-top-1"
          onSubmit={(e) => {
            e.preventDefault()
            if (!title.trim()) return
            addTask(title.trim(), priority, 'This week')
            setTitle('')
            setAdding(false)
          }}
        >
          <label className="sr-only" htmlFor="new-task">
            Task title
          </label>
          <input id="new-task" autoFocus className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" maxLength={80} />
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="new-task-priority">
              Priority
            </label>
            <select id="new-task-priority" className={cn(fieldClass, 'flex-1')} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button type="submit" className="rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">
              Add
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3">
        {GROUPS.map(({ id, label, icon: Icon, color }) => {
          const items = visible.filter((t) => t.priority === id)
          if (items.length === 0) return null
          return (
            <div key={id} className="flex flex-col gap-1">
              <p className="flex items-center gap-2 text-sm">
                <Icon className={cn('size-4', color)} aria-hidden="true" />
                {label}
                <span className="text-xs text-muted-foreground">{items.filter((t) => !t.done).length}</span>
              </p>
              <ul className="flex flex-col">
                {items.map((t) => (
                  <li key={t.id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-sm hover:bg-muted">
                      <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} className="peer sr-only" />
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex size-4 shrink-0 items-center justify-center rounded border peer-focus-visible:outline-2 peer-focus-visible:outline-ring',
                          t.done ? 'border-primary bg-primary text-primary-foreground' : id === 'high' ? 'border-destructive' : 'border-input',
                        )}
                      >
                        {t.done && <Check className="size-3" strokeWidth={3} />}
                      </span>
                      <span className={cn('flex-1 truncate', t.done && 'text-muted-foreground line-through')}>{t.title}</span>
                      <span className={cn('text-xs', t.due === 'Today' && !t.done ? 'text-destructive' : 'text-muted-foreground')}>{t.due}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        {visible.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">All clear. Nice work.</p>}
      </div>
    </Panel>
  )
}
