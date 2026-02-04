'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Sparkles, Check, Edit2, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import type { WorkoutDay, Exercise, ExerciseSet } from '@/lib/types'
import { cn } from '@/lib/utils'

const generateId = () => Math.random().toString(36).substring(2, 9)

interface GeneratedExercise {
  name: string
  muscleGroup: string
  sets: number
  reps: number
  suggestedWeight: number | null
  notes: string | null
}

interface GeneratedDay {
  dayName: string
  muscleGroups: string[]
  exercises: GeneratedExercise[]
}

interface GeneratedRoutine {
  routine: GeneratedDay[]
  recommendations: string
  changes: string[]
}

export default function AIRoutinePage() {
  const router = useRouter()
  const {
    profile,
    getActiveRoutine,
    strengthRecords,
    weightHistory,
    setActiveRoutine,
    routines,
    isLoaded,
  } = useGymData()

  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedRoutine, setGeneratedRoutine] = useState<GeneratedRoutine | null>(null)
  const [error, setError] = useState<string | null>(null)

  const activeRoutine = getActiveRoutine()

  const generateRoutine = async () => {
    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch('/api/generate-routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          previousRoutine: activeRoutine,
          strengthRecords: strengthRecords.slice(-30),
          weightHistory: weightHistory.slice(-10),
        }),
      })

      if (!response.ok) {
        throw new Error('Error al generar la rutina')
      }

      const data = await response.json()
      setGeneratedRoutine(data)
    } catch (err) {
      setError('No se pudo generar la rutina. Por favor intenta de nuevo.')
      console.error(err)
    } finally {
      setIsGenerating(false)
    }
  }

  const acceptRoutine = () => {
    if (!generatedRoutine) return

    const days: WorkoutDay[] = generatedRoutine.routine.map((day) => ({
      id: generateId(),
      dayName: day.dayName,
      muscleGroups: day.muscleGroups,
      exercises: day.exercises.map((ex) => ({
        id: generateId(),
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: Array.from({ length: ex.sets }, () => ({
          id: generateId(),
          targetReps: ex.reps,
          weight: ex.suggestedWeight || undefined,
          completed: false,
        } as ExerciseSet)),
      } as Exercise)),
    }))

    const weekNumber = routines.length + 1
    setActiveRoutine({
      id: generateId(),
      weekNumber,
      startDate: new Date().toISOString(),
      days,
      isActive: true,
    })

    router.push('/routines')
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6 flex items-center gap-4">
          <Link href="/routines">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">IA Entrenadora</h1>
            <p className="text-sm text-muted-foreground">
              Genera rutinas personalizadas con IA
            </p>
          </div>
        </header>

        {!generatedRoutine && !isGenerating && (
          <div className="mb-6 rounded-xl border border-border bg-card p-6">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20">
                <Sparkles className="h-10 w-10 text-primary" />
              </div>
            </div>

            <h2 className="mb-2 text-center text-lg font-semibold text-foreground">
              Rutina Inteligente
            </h2>
            <p className="mb-6 text-center text-sm text-muted-foreground">
              Nuestra IA analizara tu perfil, progreso y objetivos para crear
              una rutina de hipertrofia optimizada para ti.
            </p>

            <div className="mb-6 space-y-2 rounded-lg bg-secondary/50 p-4">
              <h3 className="text-sm font-medium text-foreground">La IA considerara:</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>- Tu peso actual ({profile.currentWeight} kg) y objetivo ({profile.targetWeight} kg)</li>
                <li>- Tu nivel de experiencia ({profile.level})</li>
                <li>- Tus registros de fuerza recientes</li>
                <li>- Tu rutina anterior (si existe)</li>
                <li>- Tus restricciones alimenticias</li>
              </ul>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-destructive/20 p-3 text-center text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={generateRoutine}
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Generar Mi Rutina
            </Button>
          </div>
        )}

        {isGenerating && (
          <div className="rounded-xl border border-border bg-card p-8">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
                <RefreshCw className="h-8 w-8 animate-spin text-primary" />
              </div>
              <h2 className="mb-2 text-lg font-semibold text-foreground">
                Generando tu rutina...
              </h2>
              <p className="text-sm text-muted-foreground">
                Analizando tu perfil y creando un plan personalizado
              </p>
            </div>
          </div>
        )}

        {generatedRoutine && !isGenerating && (
          <>
            <div className="mb-6 rounded-xl border border-primary/30 bg-primary/10 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="font-semibold text-foreground">
                  Rutina Generada por IA
                </h2>
              </div>
              <p className="text-sm text-muted-foreground">
                {generatedRoutine.recommendations}
              </p>
            </div>

            {generatedRoutine.changes.length > 0 && (
              <div className="mb-6 rounded-xl border border-border bg-card p-4">
                <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                  Cambios Respecto a la Rutina Anterior
                </h3>
                <ul className="space-y-2">
                  {generatedRoutine.changes.map((change, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-sm text-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {change}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-6 space-y-4">
              {generatedRoutine.routine.map((day, dayIndex) => (
                <div
                  key={dayIndex}
                  className="rounded-xl border border-border bg-card p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{day.dayName}</h3>
                      <div className="flex flex-wrap gap-1">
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
                    <span className="text-sm text-muted-foreground">
                      {day.exercises.length} ejercicios
                    </span>
                  </div>

                  <div className="space-y-2">
                    {day.exercises.map((exercise, exIndex) => (
                      <div
                        key={exIndex}
                        className={cn(
                          'rounded-lg bg-secondary/50 p-3',
                          exercise.notes && 'border-l-2 border-primary'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-foreground">
                            {exercise.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {exercise.sets}x{exercise.reps}
                            {exercise.suggestedWeight && ` @ ${exercise.suggestedWeight}kg`}
                          </p>
                        </div>
                        {exercise.notes && (
                          <p className="mt-1 text-xs text-primary">{exercise.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={generateRoutine}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerar
              </Button>
              <Button className="flex-1" onClick={acceptRoutine}>
                <Check className="mr-2 h-4 w-4" />
                Aceptar Rutina
              </Button>
            </div>
          </>
        )}
      </div>

      <BottomNav />
    </main>
  )
}
