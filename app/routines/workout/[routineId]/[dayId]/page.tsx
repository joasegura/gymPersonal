'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Check, Clock, Smile, Meh, Frown } from 'lucide-react'
import Link from 'next/link'
import type { Exercise, ExerciseSet, WorkoutSession } from '@/lib/types'
import { cn } from '@/lib/utils'

const generateId = () => Math.random().toString(36).substring(2, 9)

export default function WorkoutSessionPage() {
  const params = useParams()
  const router = useRouter()
  const { routines, addSession, addStrengthRecord, isLoaded } = useGymData()

  const [exercises, setExercises] = useState<Exercise[]>([])
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [startTime] = useState(new Date())
  const [feeling, setFeeling] = useState<'great' | 'normal' | 'tired'>('normal')
  const [isComplete, setIsComplete] = useState(false)
  const [restTimer, setRestTimer] = useState(0)
  const [isResting, setIsResting] = useState(false)

  const routineId = params.routineId as string
  const dayId = params.dayId as string

  const routine = routines.find((r) => r.id === routineId)
  const day = routine?.days.find((d) => d.id === dayId)

  useEffect(() => {
    if (day && exercises.length === 0) {
      setExercises(JSON.parse(JSON.stringify(day.exercises)))
    }
  }, [day, exercises.length])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer((prev) => prev - 1)
      }, 1000)
    } else if (restTimer === 0) {
      setIsResting(false)
    }
    return () => clearInterval(interval)
  }, [isResting, restTimer])

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!routine || !day) {
    return (
      <main className="min-h-screen bg-background pb-24">
        <div className="mx-auto max-w-lg px-4 py-6">
          <p className="text-center text-muted-foreground">
            Rutina no encontrada
          </p>
          <Link href="/routines">
            <Button className="mt-4 w-full">Volver a Rutinas</Button>
          </Link>
        </div>
        <BottomNav />
      </main>
    )
  }

  const currentExercise = exercises[currentExerciseIndex]
  const completedSets = currentExercise?.sets.filter((s) => s.completed).length || 0
  const totalSets = currentExercise?.sets.length || 0
  const progress = exercises.length > 0
    ? exercises.reduce(
        (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
        0
      ) / exercises.reduce((acc, ex) => acc + ex.sets.length, 0)
    : 0

  const updateSet = (setIndex: number, updates: Partial<ExerciseSet>) => {
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === currentExerciseIndex
          ? {
              ...ex,
              sets: ex.sets.map((set, si) =>
                si === setIndex ? { ...set, ...updates } : set
              ),
            }
          : ex
      )
    )
  }

  const completeSet = (setIndex: number) => {
    const set = currentExercise.sets[setIndex]
    if (!set.weight || !set.actualReps) return

    updateSet(setIndex, { completed: true })
    setIsResting(true)
    setRestTimer(90)

    const estimated1RM = set.weight * (1 + set.actualReps / 30)
    addStrengthRecord({
      id: generateId(),
      exerciseName: currentExercise.name,
      date: new Date().toISOString(),
      weight: set.weight,
      reps: set.actualReps,
      estimated1RM,
    })
  }

  const finishWorkout = () => {
    const duration = Math.round(
      (new Date().getTime() - startTime.getTime()) / 60000
    )

    const session: WorkoutSession = {
      id: generateId(),
      date: new Date().toISOString(),
      routineId,
      dayId,
      exercises,
      feeling,
      duration,
      completed: true,
    }

    addSession(session)
    setIsComplete(true)
  }

  if (isComplete) {
    return (
      <main className="min-h-screen bg-background pb-24">
        <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-success">
            <Check className="h-12 w-12 text-success-foreground" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-foreground">
            Entrenamiento Completado
          </h1>
          <p className="mb-8 text-muted-foreground">
            Excelente trabajo. Sigue asi para alcanzar tus metas.
          </p>

          <div className="mb-8 grid w-full grid-cols-3 gap-4">
            <div className="rounded-xl bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {exercises.reduce(
                  (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
                  0
                )}
              </p>
              <p className="text-xs text-muted-foreground">Series</p>
            </div>
            <div className="rounded-xl bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {Math.round(
                  (new Date().getTime() - startTime.getTime()) / 60000
                )}
              </p>
              <p className="text-xs text-muted-foreground">Minutos</p>
            </div>
            <div className="rounded-xl bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {exercises.reduce(
                  (acc, ex) =>
                    acc +
                    ex.sets.reduce(
                      (setAcc, set) =>
                        set.completed && set.weight && set.actualReps
                          ? setAcc + set.weight * set.actualReps
                          : setAcc,
                      0
                    ),
                  0
                )}
              </p>
              <p className="text-xs text-muted-foreground">kg Total</p>
            </div>
          </div>

          <Link href="/" className="w-full">
            <Button className="w-full" size="lg">
              Volver al Inicio
            </Button>
          </Link>
        </div>
        <BottomNav />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <div className="mb-4 flex items-center justify-between">
            <Link href="/routines">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {Math.round(
                (new Date().getTime() - startTime.getTime()) / 60000
              )}{' '}
              min
            </div>
          </div>

          <div className="mb-2">
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>

          <h1 className="text-xl font-bold text-foreground">{day.dayName}</h1>
          <p className="text-sm text-muted-foreground">
            {day.muscleGroups.join(' - ')}
          </p>
        </header>

        {isResting && (
          <div className="mb-6 rounded-xl border border-primary/30 bg-primary/10 p-4 text-center">
            <p className="mb-1 text-sm text-muted-foreground">Descanso</p>
            <p className="text-4xl font-bold text-primary">
              {Math.floor(restTimer / 60)}:
              {(restTimer % 60).toString().padStart(2, '0')}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => setIsResting(false)}
            >
              Saltar
            </Button>
          </div>
        )}

        <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
          {exercises.map((ex, index) => {
            const exCompletedSets = ex.sets.filter((s) => s.completed).length
            const exTotalSets = ex.sets.length
            const isExComplete = exCompletedSets === exTotalSets
            return (
              <button
                key={ex.id}
                onClick={() => setCurrentExerciseIndex(index)}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                  index === currentExerciseIndex
                    ? 'bg-primary text-primary-foreground'
                    : isExComplete
                      ? 'bg-success/20 text-success'
                      : 'bg-secondary text-muted-foreground'
                )}
              >
                {ex.name.split(' ')[0]}
                {isExComplete && <Check className="ml-1 inline h-3 w-3" />}
              </button>
            )
          })}
        </div>

        {currentExercise && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {currentExercise.name}
              </h2>
              <p className="text-sm text-muted-foreground">
                {completedSets}/{totalSets} series completadas
              </p>
            </div>

            <div className="space-y-3">
              {currentExercise.sets.map((set, setIndex) => (
                <div
                  key={set.id}
                  className={cn(
                    'rounded-lg border p-3 transition-all',
                    set.completed
                      ? 'border-success/30 bg-success/10'
                      : 'border-border bg-secondary/50'
                  )}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      Serie {setIndex + 1}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Objetivo: {set.targetReps} reps
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="mb-1 block text-xs text-muted-foreground">
                        Peso (kg)
                      </label>
                      <Input
                        type="number"
                        value={set.weight || ''}
                        onChange={(e) =>
                          updateSet(setIndex, {
                            weight: Number(e.target.value) || undefined,
                          })
                        }
                        disabled={set.completed}
                        className="h-12 text-center text-lg"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="mb-1 block text-xs text-muted-foreground">
                        Reps
                      </label>
                      <Input
                        type="number"
                        value={set.actualReps || ''}
                        onChange={(e) =>
                          updateSet(setIndex, {
                            actualReps: Number(e.target.value) || undefined,
                          })
                        }
                        disabled={set.completed}
                        className="h-12 text-center text-lg"
                      />
                    </div>
                    <div className="pt-5">
                      <Button
                        size="icon"
                        variant={set.completed ? 'default' : 'outline'}
                        className={cn(
                          'h-12 w-12',
                          set.completed && 'bg-success hover:bg-success'
                        )}
                        onClick={() => !set.completed && completeSet(setIndex)}
                        disabled={set.completed}
                      >
                        <Check className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6">
          <p className="mb-2 text-sm text-muted-foreground">
            Como te sientes hoy?
          </p>
          <div className="flex gap-2">
            {[
              { value: 'great', icon: Smile, label: 'Genial' },
              { value: 'normal', icon: Meh, label: 'Normal' },
              { value: 'tired', icon: Frown, label: 'Cansado' },
            ].map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                onClick={() => setFeeling(value as typeof feeling)}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-lg border p-3 transition-colors',
                  feeling === value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/30'
                )}
              >
                <Icon className="h-6 w-6" />
                <span className="text-xs">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <Button
          className="w-full"
          size="lg"
          onClick={finishWorkout}
          disabled={progress < 0.5}
        >
          Terminar Entrenamiento
        </Button>
      </div>

      <BottomNav />
    </main>
  )
}
