'use client'

import { cn } from '@/lib/utils'

interface WeekProgressProps {
  completedDays: number[]
  targetDays: number
}

const dayLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function WeekProgress({ completedDays, targetDays }: WeekProgressProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">Esta Semana</h3>
        <span className="text-sm text-muted-foreground">
          {completedDays.length}/{targetDays} dias
        </span>
      </div>
      <div className="flex justify-between gap-2">
        {dayLabels.map((label, index) => {
          const isCompleted = completedDays.includes(index)
          const isToday = new Date().getDay() === (index + 1) % 7
          return (
            <div key={label} className="flex flex-col items-center gap-2">
              <span className="text-xs text-muted-foreground">{label}</span>
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full transition-all',
                  isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : isToday
                      ? 'border-2 border-primary bg-transparent'
                      : 'bg-secondary text-muted-foreground'
                )}
              >
                {isCompleted && (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
