'use client'

import { useState } from 'react'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { Plus, Sparkles, ChevronRight, Dumbbell } from 'lucide-react'
import Link from 'next/link'
import type { WorkoutDay } from '@/lib/types'

export default function RoutinesPage() {
  const { isLoaded, getActiveRoutine, routines } = useGymData()
  const [showHistory, setShowHistory] = useState(false)

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const activeRoutine = getActiveRoutine()
  const pastRoutines = routines.filter((r) => !r.isActive)

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Mis Rutinas</h1>
          <p className="text-sm text-muted-foreground">
            Gestiona tu plan de entrenamiento semanal
          </p>
        </header>

        <div className="mb-6 flex gap-3">
          <Link href="/routines/create" className="flex-1">
            <Button variant="outline" className="w-full bg-transparent">
              <Plus className="mr-2 h-4 w-4" />
              Crear Rutina
            </Button>
          </Link>
          <Link href="/routines/ai" className="flex-1">
            <Button className="w-full">
              <Sparkles className="mr-2 h-4 w-4" />
              Generar con IA
            </Button>
          </Link>
        </div>

        {activeRoutine ? (
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Rutina Actual
              </h2>
              <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-medium text-primary">
                Semana {activeRoutine.weekNumber}
              </span>
            </div>
            <div className="space-y-3">
              {activeRoutine.days.map((day) => (
                <DayCard key={day.id} day={day} routineId={activeRoutine.id} />
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-6 rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
              <Dumbbell className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              Sin rutina activa
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Crea una rutina o genera una con nuestra IA entrenadora
            </p>
          </div>
        )}

        {pastRoutines.length > 0 && (
          <div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="mb-3 flex w-full items-center justify-between text-left"
            >
              <h2 className="text-lg font-semibold text-foreground">
                Historial de Rutinas
              </h2>
              <ChevronRight
                className={`h-5 w-5 text-muted-foreground transition-transform ${
                  showHistory ? 'rotate-90' : ''
                }`}
              />
            </button>
            {showHistory && (
              <div className="space-y-3">
                {pastRoutines.map((routine) => (
                  <div
                    key={routine.id}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">
                          Semana {routine.weekNumber}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(routine.startDate).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {routine.days.length} dias
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  )
}

function DayCard({ day, routineId }: { day: WorkoutDay; routineId: string }) {
  return (
    <Link href={`/routines/workout/${routineId}/${day.id}`}>
      <div className="rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">{day.dayName}</h3>
            <div className="mt-1 flex flex-wrap gap-1">
              {day.muscleGroups.map((group) => (
                <span
                  key={group}
                  className="text-xs text-muted-foreground"
                >
                  {group}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {day.exercises.length} ejercicios
            </span>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
      </div>
    </Link>
  )
}
