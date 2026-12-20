'use client'

import { useEffect, useRef } from 'react'
import { Atom, BookMarked, BookOpen, Calculator, FlaskConical, Leaf, Star, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUBJECTS, type SubjectId } from '@/lib/athena-data'

const SUBJECT_ICONS: Record<SubjectId, typeof Atom> = {
  math: Calculator,
  physics: Atom,
  chemistry: FlaskConical,
  biology: Leaf,
  english: BookOpen,
  test: Star,
  review: BookMarked,
}

export function SubjectIcon({ subject, className }: { subject: SubjectId; className?: string }) {
  const Icon = SUBJECT_ICONS[subject]
  return <Icon aria-hidden="true" className={cn('size-4 shrink-0', className)} style={{ color: SUBJECTS[subject].color }} />
}

export function Panel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('glass rounded-2xl text-card-foreground', className)} {...props}>
      {children}
    </section>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const first = ref.current?.querySelector<HTMLElement>('input, select, textarea, button:not([data-close])')
    first?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-background/60 px-4 pt-[12vh] backdrop-blur-sm animate-in fade-in-0">
      <button type="button" aria-label="Close dialog" className="absolute inset-0 cursor-default" onClick={onClose} data-close />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'glass w-full max-w-md rounded-2xl bg-popover/75! text-popover-foreground animate-in zoom-in-95 fade-in-0',
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-serif text-xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            data-close
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export const fieldClass =
  'w-full rounded-lg border border-input bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring'
