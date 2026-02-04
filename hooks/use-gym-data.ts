'use client'

import { useLocalStorage } from './use-local-storage'
import type {
  UserProfile,
  WeeklyRoutine,
  WorkoutSession,
  WeightEntry,
  StrengthRecord,
  Achievement,
} from '@/lib/types'

const defaultProfile: UserProfile = {
  name: 'Usuario',
  age: 27,
  height: 175,
  currentWeight: 57,
  targetWeight: 70,
  trainingDays: 4,
  level: 'beginner',
  goal: 'Ganar masa muscular',
  supplements: ['Creatina'],
  dietaryRestrictions: ['Sin huevo', 'Sin leche'],
}

const defaultAchievements: Achievement[] = [
  {
    id: '1',
    name: 'Primera Sesion',
    description: 'Completa tu primer entrenamiento',
    icon: 'trophy',
    progress: 0,
    target: 1,
  },
  {
    id: '2',
    name: 'Semana Completa',
    description: 'Entrena 4 dias en una semana',
    icon: 'calendar',
    progress: 0,
    target: 4,
  },
  {
    id: '3',
    name: 'Constancia',
    description: 'Entrena durante 4 semanas seguidas',
    icon: 'flame',
    progress: 0,
    target: 4,
  },
  {
    id: '4',
    name: 'Progreso de Fuerza',
    description: 'Aumenta el peso en cualquier ejercicio',
    icon: 'trending-up',
    progress: 0,
    target: 1,
  },
  {
    id: '5',
    name: 'Primer Kilo',
    description: 'Gana tu primer kilo de peso corporal',
    icon: 'scale',
    progress: 0,
    target: 1,
  },
]

export function useGymData() {
  const [profile, setProfile, profileLoaded] = useLocalStorage<UserProfile>('gym-profile', defaultProfile)
  const [routines, setRoutines, routinesLoaded] = useLocalStorage<WeeklyRoutine[]>('gym-routines', [])
  const [sessions, setSessions, sessionsLoaded] = useLocalStorage<WorkoutSession[]>('gym-sessions', [])
  const [weightHistory, setWeightHistory, weightLoaded] = useLocalStorage<WeightEntry[]>('gym-weight', [])
  const [strengthRecords, setStrengthRecords, strengthLoaded] = useLocalStorage<StrengthRecord[]>('gym-strength', [])
  const [achievements, setAchievements, achievementsLoaded] = useLocalStorage<Achievement[]>('gym-achievements', defaultAchievements)

  const isLoaded = profileLoaded && routinesLoaded && sessionsLoaded && weightLoaded && strengthLoaded && achievementsLoaded

  const addSession = (session: WorkoutSession) => {
    setSessions((prev) => [...prev, session])
    updateAchievements(session)
  }

  const updateSession = (sessionId: string, updates: Partial<WorkoutSession>) => {
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, ...updates } : s)))
  }

  const addWeightEntry = (entry: WeightEntry) => {
    setWeightHistory((prev) => [...prev, entry])
    setProfile((prev) => ({ ...prev, currentWeight: entry.weight }))
  }

  const addStrengthRecord = (record: StrengthRecord) => {
    setStrengthRecords((prev) => [...prev, record])
  }

  const setActiveRoutine = (routine: WeeklyRoutine) => {
    setRoutines((prev) => [
      ...prev.map((r) => ({ ...r, isActive: false })),
      { ...routine, isActive: true },
    ])
  }

  const updateAchievements = (session: WorkoutSession) => {
    setAchievements((prev) => {
      const updated = [...prev]
      const firstSession = updated.find((a) => a.id === '1')
      if (firstSession && !firstSession.unlockedAt) {
        firstSession.progress = 1
        firstSession.unlockedAt = new Date().toISOString()
      }
      return updated
    })
  }

  const getActiveRoutine = () => routines.find((r) => r.isActive)

  const getWeekSessions = () => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())
    startOfWeek.setHours(0, 0, 0, 0)

    return sessions.filter((s) => new Date(s.date) >= startOfWeek)
  }

  const getMonthSessions = (month: number, year: number) => {
    return sessions.filter((s) => {
      const date = new Date(s.date)
      return date.getMonth() === month && date.getFullYear() === year
    })
  }

  const calculateStreak = () => {
    if (sessions.length === 0) return 0
    
    const sortedSessions = [...sessions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    
    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const uniqueDays = new Set(
      sortedSessions.map((s) => new Date(s.date).toDateString())
    )
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(today.getDate() - i)
      
      if (uniqueDays.has(checkDate.toDateString())) {
        streak++
      } else if (i > 0) {
        break
      }
    }
    
    return streak
  }

  const exportData = () => {
    const data = {
      profile,
      routines,
      sessions,
      weightHistory,
      strengthRecords,
      achievements,
      exportedAt: new Date().toISOString(),
    }
    return JSON.stringify(data, null, 2)
  }

  const importData = (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString)
      if (data.profile) setProfile(data.profile)
      if (data.routines) setRoutines(data.routines)
      if (data.sessions) setSessions(data.sessions)
      if (data.weightHistory) setWeightHistory(data.weightHistory)
      if (data.strengthRecords) setStrengthRecords(data.strengthRecords)
      if (data.achievements) setAchievements(data.achievements)
      return true
    } catch {
      return false
    }
  }

  return {
    profile,
    setProfile,
    routines,
    setRoutines,
    sessions,
    setSessions,
    weightHistory,
    setWeightHistory,
    strengthRecords,
    setStrengthRecords,
    achievements,
    setAchievements,
    isLoaded,
    addSession,
    updateSession,
    addWeightEntry,
    addStrengthRecord,
    setActiveRoutine,
    getActiveRoutine,
    getWeekSessions,
    getMonthSessions,
    calculateStreak,
    exportData,
    importData,
  }
}
