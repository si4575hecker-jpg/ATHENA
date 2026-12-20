import { AthenaProvider } from '@/components/athena/athena-provider'
import { Sidebar } from '@/components/athena/sidebar'
import { Header } from '@/components/athena/header'
import { Scheduler } from '@/components/athena/scheduler'
import { TimerCard } from '@/components/athena/timer-card'
import { TasksCard } from '@/components/athena/tasks-card'
import { AiCard, AnalyticsCard, SubjectBreakdown } from '@/components/athena/analytics-cards'
import { AiPanel } from '@/components/athena/ai-panel'
import { CommandPalette } from '@/components/athena/command-palette'
import { FocusMode } from '@/components/athena/focus-mode'

export default function Page() {
  return (
    <AthenaProvider>
      <div className="mx-auto flex min-h-dvh max-w-[110rem] gap-4 p-4">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-4">
          <Header />
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16.5rem] xl:grid-cols-[minmax(0,1fr)_18.5rem]">
            <Scheduler />
            <div className="flex flex-col gap-4">
              <TimerCard />
              <TasksCard />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_17rem_15rem]">
            <div className="md:col-span-2 xl:col-span-1 xl:min-w-0">
              <AnalyticsCard />
            </div>
            <SubjectBreakdown />
            <AiCard />
          </div>
        </main>
      </div>
      <AiPanel />
      <CommandPalette />
      <FocusMode />
    </AthenaProvider>
  )
}
