'use client'

import Link from 'next/link'
import { ArrowRight, Dumbbell, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { WorkoutDay } from '@/lib/types'

interface TodayWorkoutCardProps {
  workout?: WorkoutDay
  isCompleted?: boolean
}

export function TodayWorkoutCard({ workout, isCompleted }: TodayWorkoutCardProps) {
  if (!workout) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
            <Dumbbell className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Dia de Descanso</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Recuperate para tu proxima sesion
          </p>
        </div>
      </div>
    )
  }

  if (isCompleted) {
    return (
      <div className="rounded-xl border border-success/30 bg-success/10 p-6">
        <div className="flex flex-col items-center justify-center py-4 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success">
            <svg
              className="h-8 w-8 text-success-foreground"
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
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            Entrenamiento Completado
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Excelente trabajo hoy
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Entrenamiento de Hoy</p>
          <h3 className="text-xl font-bold text-foreground">{workout.dayName}</h3>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
          <Dumbbell className="h-6 w-6 text-primary-foreground" />
        </div>
      </div>
      
      <div className="mb-4 flex flex-wrap gap-2">
        {workout.muscleGroups.map((group) => (
          <span
            key={group}
            className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground"
          >
            {group}
          </span>
        ))}
      </div>

      <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <Dumbbell className="h-4 w-4" />
          {workout.exercises.length} ejercicios
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          ~45-60 min
        </span>
      </div>

      <Link href={`/routines/workout/${workout.id}`}>
        <Button className="w-full" size="lg">
          Comenzar Entrenamiento
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </Link>
    </div>
  )
}
