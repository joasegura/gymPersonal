'use client'

import { useState, useMemo } from 'react'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Smile, Meh, Frown, Clock, Dumbbell, X } from 'lucide-react'
import type { WorkoutSession } from '@/lib/types'
import { cn } from '@/lib/utils'

const DAYS = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab']
const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export default function HistoryPage() {
  const { sessions, routines, isLoaded } = useGymData()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedSession, setSelectedSession] = useState<WorkoutSession | null>(null)

  const month = currentDate.getMonth()
  const year = currentDate.getFullYear()

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startingDay = firstDay.getDay()
    const totalDays = lastDay.getDate()

    const days: { date: Date | null; sessions: WorkoutSession[] }[] = []

    for (let i = 0; i < startingDay; i++) {
      days.push({ date: null, sessions: [] })
    }

    for (let i = 1; i <= totalDays; i++) {
      const date = new Date(year, month, i)
      const daySessions = sessions.filter((s) => {
        const sessionDate = new Date(s.date)
        return (
          sessionDate.getDate() === i &&
          sessionDate.getMonth() === month &&
          sessionDate.getFullYear() === year
        )
      })
      days.push({ date, sessions: daySessions })
    }

    return days
  }, [month, year, sessions])

  const monthSessions = useMemo(() => {
    return sessions.filter((s) => {
      const date = new Date(s.date)
      return date.getMonth() === month && date.getFullYear() === year
    })
  }, [sessions, month, year])

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const getFeelingIcon = (feeling: string) => {
    switch (feeling) {
      case 'great':
        return <Smile className="h-4 w-4 text-success" />
      case 'tired':
        return <Frown className="h-4 w-4 text-warning" />
      default:
        return <Meh className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getRoutineDayName = (session: WorkoutSession) => {
    const routine = routines.find((r) => r.id === session.routineId)
    const day = routine?.days.find((d) => d.id === session.dayId)
    return day?.dayName || 'Entrenamiento'
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Historial</h1>
          <p className="text-sm text-muted-foreground">
            Revisa tus entrenamientos anteriores
          </p>
        </header>

        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={prevMonth}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h2 className="text-lg font-semibold text-foreground">
              {MONTHS[month]} {year}
            </h2>
            <Button variant="ghost" size="icon" onClick={nextMonth}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1">
            {DAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              const isToday =
                day.date?.toDateString() === new Date().toDateString()
              const hasSession = day.sessions.length > 0

              return (
                <button
                  key={index}
                  onClick={() => {
                    if (hasSession) {
                      setSelectedSession(day.sessions[0])
                    }
                  }}
                  disabled={!day.date}
                  className={cn(
                    'relative flex h-10 items-center justify-center rounded-lg text-sm transition-colors',
                    !day.date && 'invisible',
                    day.date && 'hover:bg-secondary',
                    isToday && 'border border-primary',
                    hasSession && 'bg-primary/20 font-medium text-primary'
                  )}
                >
                  {day.date?.getDate()}
                  {hasSession && (
                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">
            Sesiones del Mes ({monthSessions.length})
          </h2>
        </div>

        {monthSessions.length > 0 ? (
          <div className="space-y-3">
            {monthSessions
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((session) => (
                <button
                  key={session.id}
                  onClick={() => setSelectedSession(session)}
                  className="w-full rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-primary/30"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">
                        {getRoutineDayName(session)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(session.date).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {getFeelingIcon(session.feeling)}
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                          {session.exercises.reduce(
                            (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
                            0
                          )}{' '}
                          series
                        </p>
                        {session.duration && (
                          <p className="text-xs text-muted-foreground">
                            {session.duration} min
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <Dumbbell className="mx-auto mb-2 h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">Sin entrenamientos este mes</p>
            <p className="text-sm text-muted-foreground">
              Completa tu primera sesion para verla aqui
            </p>
          </div>
        )}

        {selectedSession && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm">
            <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">
                    {getRoutineDayName(selectedSession)}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedSession.date).toLocaleDateString('es-ES', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedSession(null)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="mb-4 flex gap-4">
                <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">
                    {selectedSession.duration || '-'} min
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
                  {getFeelingIcon(selectedSession.feeling)}
                  <span className="text-sm capitalize text-foreground">
                    {selectedSession.feeling === 'great'
                      ? 'Genial'
                      : selectedSession.feeling === 'tired'
                        ? 'Cansado'
                        : 'Normal'}
                  </span>
                </div>
              </div>

              <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                Ejercicios Realizados
              </h3>
              <div className="space-y-3">
                {selectedSession.exercises.map((exercise) => {
                  const completedSets = exercise.sets.filter((s) => s.completed)
                  const totalVolume = completedSets.reduce(
                    (acc, set) =>
                      set.weight && set.actualReps
                        ? acc + set.weight * set.actualReps
                        : acc,
                    0
                  )
                  const maxWeight = Math.max(
                    ...completedSets.map((s) => s.weight || 0)
                  )

                  return (
                    <div
                      key={exercise.id}
                      className="rounded-lg border border-border bg-secondary/50 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <p className="font-medium text-foreground">{exercise.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {completedSets.length}/{exercise.sets.length} series
                        </p>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <span className="text-muted-foreground">
                          Max: <span className="text-foreground">{maxWeight} kg</span>
                        </span>
                        <span className="text-muted-foreground">
                          Vol: <span className="text-foreground">{totalVolume} kg</span>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  )
}
