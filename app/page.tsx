'use client'

import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { StatCard } from '@/components/stat-card'
import { WeekProgress } from '@/components/week-progress'
import { MotivationalMessage } from '@/components/motivational-message'
import { TodayWorkoutCard } from '@/components/today-workout-card'
import { Scale, TrendingUp, Flame, Dumbbell } from 'lucide-react'

export default function Dashboard() {
  const {
    profile,
    isLoaded,
    getActiveRoutine,
    getWeekSessions,
    calculateStreak,
    weightHistory,
  } = useGymData()

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const activeRoutine = getActiveRoutine()
  const weekSessions = getWeekSessions()
  const streak = calculateStreak()

  const today = new Date()
  const dayOfWeek = today.getDay()
  const dayMapping: Record<number, string> = {
    1: 'Lunes',
    2: 'Martes',
    3: 'Miercoles',
    4: 'Jueves',
    5: 'Viernes',
    6: 'Sabado',
    0: 'Domingo',
  }
  const todayName = dayMapping[dayOfWeek]
  const todayWorkout = activeRoutine?.days.find((d) => d.dayName === todayName)

  const completedDays = weekSessions.map((s) => {
    const d = new Date(s.date).getDay()
    return d === 0 ? 6 : d - 1
  })

  const isTodayCompleted = weekSessions.some(
    (s) => new Date(s.date).toDateString() === today.toDateString()
  )

  const weightChange =
    weightHistory.length >= 2
      ? weightHistory[weightHistory.length - 1].weight -
        weightHistory[weightHistory.length - 2].weight
      : 0

  const totalVolume = weekSessions.reduce((acc, session) => {
    return (
      acc +
      session.exercises.reduce((exAcc, ex) => {
        return (
          exAcc +
          ex.sets.reduce((setAcc, set) => {
            if (set.completed && set.weight && set.actualReps) {
              return setAcc + set.weight * set.actualReps
            }
            return setAcc
          }, 0)
        )
      }, 0)
    )
  }, 0)

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <p className="text-sm text-muted-foreground">Bienvenido de nuevo</p>
          <h1 className="text-2xl font-bold text-foreground">{profile.name}</h1>
        </header>

        <div className="mb-6">
          <MotivationalMessage streak={streak} />
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4">
          <StatCard
            title="Peso Actual"
            value={profile.currentWeight}
            unit="kg"
            change={weightChange}
            changeLabel="kg"
            icon={<Scale className="h-5 w-5" />}
          />
          <StatCard
            title="Objetivo"
            value={profile.targetWeight}
            unit="kg"
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <StatCard
            title="Racha"
            value={streak}
            unit="dias"
            icon={<Flame className="h-5 w-5" />}
          />
          <StatCard
            title="Volumen Semanal"
            value={totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : totalVolume}
            unit="kg"
            icon={<Dumbbell className="h-5 w-5" />}
          />
        </div>

        <div className="mb-6">
          <WeekProgress
            completedDays={[...new Set(completedDays)]}
            targetDays={profile.trainingDays}
          />
        </div>

        <div className="mb-6">
          <TodayWorkoutCard
            workout={todayWorkout}
            isCompleted={isTodayCompleted}
          />
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
