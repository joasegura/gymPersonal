'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Plus, Trash2, GripVertical } from 'lucide-react'
import Link from 'next/link'
import type { WorkoutDay, Exercise, ExerciseSet } from '@/lib/types'
import { MUSCLE_GROUPS, EXERCISES_BY_GROUP } from '@/lib/types'

const generateId = () => Math.random().toString(36).substring(2, 9)

const createDefaultSet = (): ExerciseSet => ({
  id: generateId(),
  targetReps: 10,
  completed: false,
})

const createDefaultExercise = (name: string, muscleGroup: string): Exercise => ({
  id: generateId(),
  name,
  muscleGroup,
  sets: [createDefaultSet(), createDefaultSet(), createDefaultSet()],
})

export default function CreateRoutinePage() {
  const router = useRouter()
  const { setActiveRoutine, routines } = useGymData()
  const [days, setDays] = useState<WorkoutDay[]>([
    {
      id: generateId(),
      dayName: 'Lunes',
      muscleGroups: ['Chest', 'Triceps'],
      exercises: [],
    },
    {
      id: generateId(),
      dayName: 'Martes',
      muscleGroups: ['Back', 'Biceps'],
      exercises: [],
    },
    {
      id: generateId(),
      dayName: 'Miércoles',
      muscleGroups: ['Shoulders', 'Core'],
      exercises: [],
    },
    {
      id: generateId(),
      dayName: 'Jueves',
      muscleGroups: ['Legs', 'Glutes'],
      exercises: [],
    },
    {
      id: generateId(),
      dayName: 'Viernes',
      muscleGroups: [],
      exercises: [],
    },
    {
      id: generateId(),
      dayName: 'Sábado',
      muscleGroups: [],
      exercises: [],
    },
    {
      id: generateId(),
      dayName: 'Domingo',
      muscleGroups: [],
      exercises: [],
    },
  ])
  const [activeDay, setActiveDay] = useState(0)
  const [showExercisePicker, setShowExercisePicker] = useState(false)

  const currentDay = days[activeDay]

  const addExercise = (name: string, muscleGroup: string) => {
    const newExercise = createDefaultExercise(name, muscleGroup)
    setDays((prev) =>
      prev.map((day, i) =>
        i === activeDay
          ? { ...day, exercises: [...day.exercises, newExercise] }
          : day
      )
    )
    setShowExercisePicker(false)
  }

  const removeExercise = (exerciseId: string) => {
    setDays((prev) =>
      prev.map((day, i) =>
        i === activeDay
          ? { ...day, exercises: day.exercises.filter((e) => e.id !== exerciseId) }
          : day
      )
    )
  }

  const updateExerciseSets = (
    exerciseId: string,
    setIndex: number,
    updates: Partial<ExerciseSet>
  ) => {
    setDays((prev) =>
      prev.map((day, i) =>
        i === activeDay
          ? {
              ...day,
              exercises: day.exercises.map((ex) =>
                ex.id === exerciseId
                  ? {
                      ...ex,
                      sets: ex.sets.map((set, si) =>
                        si === setIndex ? { ...set, ...updates } : set
                      ),
                    }
                  : ex
              ),
            }
          : day
      )
    )
  }

  const addSetToExercise = (exerciseId: string) => {
    setDays((prev) =>
      prev.map((day, i) =>
        i === activeDay
          ? {
              ...day,
              exercises: day.exercises.map((ex) =>
                ex.id === exerciseId
                  ? { ...ex, sets: [...ex.sets, createDefaultSet()] }
                  : ex
              ),
            }
          : day
      )
    )
  }

  const saveRoutine = () => {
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
            <h1 className="text-2xl font-bold text-foreground">Crear Rutina</h1>
            <p className="text-sm text-muted-foreground">
              Configura tu plan semanal
            </p>
          </div>
        </header>

        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {days.map((day, index) => (
            <button
              key={day.id}
              onClick={() => setActiveDay(index)}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                index === activeDay
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {day.dayName}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <div className="mb-2 flex flex-wrap gap-2">
            {MUSCLE_GROUPS.map((group) => (
              <button
                key={group}
                onClick={() => {
                  const isSelected = currentDay.muscleGroups.includes(group)
                  setDays((prev) =>
                    prev.map((day, i) =>
                      i === activeDay
                        ? {
                            ...day,
                            muscleGroups: isSelected
                              ? day.muscleGroups.filter((g) => g !== group)
                              : [...day.muscleGroups, group],
                          }
                        : day
                    )
                  )
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  currentDay.muscleGroups.includes(group)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 space-y-3">
          {currentDay.exercises.map((exercise) => (
            <div
              key={exercise.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{exercise.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {exercise.muscleGroup}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExercise(exercise.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
                  <span>Serie</span>
                  <span>Reps</span>
                  <span>Peso (kg)</span>
                </div>
                {exercise.sets.map((set, setIndex) => (
                  <div key={set.id} className="grid grid-cols-3 gap-2">
                    <div className="flex h-10 items-center justify-center rounded-lg bg-secondary text-sm font-medium text-foreground">
                      {setIndex + 1}
                    </div>
                    <Input
                      type="number"
                      value={set.targetReps}
                      onChange={(e) =>
                        updateExerciseSets(exercise.id, setIndex, {
                          targetReps: Number(e.target.value),
                        })
                      }
                      className="h-10 text-center"
                    />
                    <Input
                      type="number"
                      placeholder="-"
                      value={set.weight || ''}
                      onChange={(e) =>
                        updateExerciseSets(exercise.id, setIndex, {
                          weight: Number(e.target.value) || undefined,
                        })
                      }
                      className="h-10 text-center"
                    />
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-muted-foreground"
                  onClick={() => addSetToExercise(exercise.id)}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Agregar serie
                </Button>
              </div>
            </div>
          ))}
        </div>

        <Button
          variant="outline"
          className="mb-6 w-full bg-transparent"
          onClick={() => setShowExercisePicker(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          Agregar Ejercicio
        </Button>

        <Button className="w-full" size="lg" onClick={saveRoutine}>
          Guardar Rutina
        </Button>

        {showExercisePicker && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm">
            <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">
                  Seleccionar Ejercicio
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowExercisePicker(false)}
                >
                  Cerrar
                </Button>
              </div>
              <div className="space-y-4">
                {currentDay.muscleGroups.map((group) => (
                  <div key={group}>
                    <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                      {group}
                    </h3>
                    <div className="space-y-1">
                      {EXERCISES_BY_GROUP[group]?.map((exercise) => (
                        <button
                          key={exercise}
                          onClick={() => addExercise(exercise, group)}
                          className="w-full rounded-lg p-3 text-left text-foreground transition-colors hover:bg-secondary"
                        >
                          {exercise}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  )
}
