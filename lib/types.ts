export interface UserProfile {
  name: string
  age: number
  height: number
  currentWeight: number
  targetWeight: number
  trainingDays: number
  level: 'beginner' | 'intermediate' | 'advanced'
  goal: string
  supplements: string[]
  dietaryRestrictions: string[]
}

export interface Exercise {
  id: string
  name: string
  muscleGroup: string
  sets: ExerciseSet[]
}

export interface ExerciseSet {
  id: string
  targetReps: number
  actualReps?: number
  weight?: number
  completed: boolean
}

export interface WorkoutDay {
  id: string
  dayName: string
  muscleGroups: string[]
  exercises: Exercise[]
}

export interface WeeklyRoutine {
  id: string
  weekNumber: number
  startDate: string
  days: WorkoutDay[]
  isActive: boolean
}

export interface WorkoutSession {
  id: string
  date: string
  routineId: string
  dayId: string
  exercises: Exercise[]
  feeling: 'great' | 'normal' | 'tired'
  duration?: number
  notes?: string
  completed: boolean
}

export interface WeightEntry {
  id: string
  date: string
  weight: number
}

export interface StrengthRecord {
  id: string
  exerciseName: string
  date: string
  weight: number
  reps: number
  estimated1RM: number
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt?: string
  progress: number
  target: number
}

export interface MotivationalMessage {
  id: string
  message: string
  type: 'streak' | 'progress' | 'general'
}

export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'Glutes',
] as const

export const EXERCISES_BY_GROUP: Record<string, string[]> = {
  Chest: ['Bench Press', 'Incline Bench Press', 'Dumbbell Fly', 'Push-ups', 'Cable Crossover'],
  Back: ['Pull-ups', 'Lat Pulldown', 'Barbell Row', 'Seated Cable Row', 'Deadlift'],
  Shoulders: ['Overhead Press', 'Lateral Raise', 'Front Raise', 'Face Pull', 'Reverse Fly'],
  Biceps: ['Barbell Curl', 'Dumbbell Curl', 'Hammer Curl', 'Preacher Curl', 'Concentration Curl'],
  Triceps: ['Tricep Pushdown', 'Skull Crushers', 'Dips', 'Overhead Extension', 'Close-Grip Bench'],
  Legs: ['Squat', 'Leg Press', 'Romanian Deadlift', 'Leg Curl', 'Leg Extension', 'Calf Raise'],
  Core: ['Plank', 'Crunches', 'Hanging Leg Raise', 'Russian Twist', 'Ab Wheel'],
  Glutes: ['Hip Thrust', 'Glute Bridge', 'Bulgarian Split Squat', 'Step-ups', 'Cable Kickback'],
}
