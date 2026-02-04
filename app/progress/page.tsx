'use client'

import { useState, useMemo } from 'react'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Scale, TrendingUp, Dumbbell, Plus, ArrowUp, ArrowDown, Minus } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts'

const generateId = () => Math.random().toString(36).substring(2, 9)

export default function ProgressPage() {
  const {
    isLoaded,
    weightHistory,
    strengthRecords,
    addWeightEntry,
    profile,
  } = useGymData()

  const [showAddWeight, setShowAddWeight] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [activeChart, setActiveChart] = useState<'weight' | 'strength' | 'volume'>('weight')

  const chartColors = {
    primary: '#f97316',
    secondary: '#22c55e',
    muted: '#71717a',
    grid: '#27272a',
  }

  const weightData = useMemo(() => {
    return weightHistory
      .slice(-30)
      .map((entry) => ({
        date: new Date(entry.date).toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short',
        }),
        weight: entry.weight,
      }))
  }, [weightHistory])

  const strengthData = useMemo(() => {
    const exerciseGroups: Record<string, { date: string; weight: number }[]> = {}
    strengthRecords.forEach((record) => {
      if (!exerciseGroups[record.exerciseName]) {
        exerciseGroups[record.exerciseName] = []
      }
      exerciseGroups[record.exerciseName].push({
        date: new Date(record.date).toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short',
        }),
        weight: record.weight,
      })
    })
    return exerciseGroups
  }, [strengthRecords])

  const topExercises = useMemo(() => {
    const exerciseMax: Record<string, { current: number; previous: number }> = {}
    strengthRecords.forEach((record) => {
      if (!exerciseMax[record.exerciseName]) {
        exerciseMax[record.exerciseName] = { current: 0, previous: 0 }
      }
      if (record.weight > exerciseMax[record.exerciseName].current) {
        exerciseMax[record.exerciseName].previous = exerciseMax[record.exerciseName].current
        exerciseMax[record.exerciseName].current = record.weight
      }
    })
    return Object.entries(exerciseMax)
      .map(([name, { current, previous }]) => ({
        name,
        current,
        change: current - previous,
      }))
      .sort((a, b) => b.current - a.current)
      .slice(0, 5)
  }, [strengthRecords])

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const handleAddWeight = () => {
    if (newWeight) {
      addWeightEntry({
        id: generateId(),
        date: new Date().toISOString(),
        weight: Number(newWeight),
      })
      setNewWeight('')
      setShowAddWeight(false)
    }
  }

  const weightChange =
    weightHistory.length >= 2
      ? (weightHistory[weightHistory.length - 1].weight - weightHistory[0].weight).toFixed(1)
      : '0'

  const weightChangeNum = Number(weightChange)

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Mi Progreso</h1>
          <p className="text-sm text-muted-foreground">
            Visualiza tu evolucion fisica y de fuerza
          </p>
        </header>

        <div className="mb-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-card p-3 text-center">
            <Scale className="mx-auto mb-1 h-5 w-5 text-primary" />
            <p className="text-lg font-bold text-foreground">{profile.currentWeight}</p>
            <p className="text-xs text-muted-foreground">kg actual</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 text-center">
            <TrendingUp className="mx-auto mb-1 h-5 w-5 text-success" />
            <p className="flex items-center justify-center gap-1 text-lg font-bold text-foreground">
              {weightChangeNum > 0 ? '+' : ''}{weightChange}
              {weightChangeNum > 0 ? (
                <ArrowUp className="h-3 w-3 text-success" />
              ) : weightChangeNum < 0 ? (
                <ArrowDown className="h-3 w-3 text-destructive" />
              ) : (
                <Minus className="h-3 w-3 text-muted-foreground" />
              )}
            </p>
            <p className="text-xs text-muted-foreground">kg ganados</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 text-center">
            <Dumbbell className="mx-auto mb-1 h-5 w-5 text-primary" />
            <p className="text-lg font-bold text-foreground">{profile.targetWeight}</p>
            <p className="text-xs text-muted-foreground">kg objetivo</p>
          </div>
        </div>

        <div className="mb-6 flex gap-2">
          {[
            { key: 'weight', label: 'Peso' },
            { key: 'strength', label: 'Fuerza' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveChart(key as typeof activeChart)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                activeChart === key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeChart === 'weight' && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-foreground">Peso Corporal</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddWeight(true)}
              >
                <Plus className="mr-1 h-4 w-4" />
                Registrar
              </Button>
            </div>

            {weightData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightData}>
                    <defs>
                      <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartColors.primary} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={chartColors.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                    <XAxis
                      dataKey="date"
                      stroke={chartColors.muted}
                      fontSize={12}
                      tickLine={false}
                    />
                    <YAxis
                      stroke={chartColors.muted}
                      fontSize={12}
                      tickLine={false}
                      domain={['dataMin - 2', 'dataMax + 2']}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        border: '1px solid #27272a',
                        borderRadius: '8px',
                        color: '#fafafa',
                      }}
                      formatter={(value: number) => [`${value} kg`, 'Peso']}
                    />
                    <Area
                      type="monotone"
                      dataKey="weight"
                      stroke={chartColors.primary}
                      strokeWidth={2}
                      fill="url(#weightGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <Scale className="mb-2 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">Sin registros de peso</p>
                <p className="text-sm text-muted-foreground">
                  Registra tu peso para ver tu progreso
                </p>
              </div>
            )}
          </div>
        )}

        {activeChart === 'strength' && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 font-semibold text-foreground">Progreso de Fuerza</h2>

            {Object.keys(strengthData).length > 0 ? (
              <>
                <div className="mb-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                      <XAxis
                        dataKey="date"
                        stroke={chartColors.muted}
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis
                        stroke={chartColors.muted}
                        fontSize={12}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#18181b',
                          border: '1px solid #27272a',
                          borderRadius: '8px',
                          color: '#fafafa',
                        }}
                      />
                      {Object.entries(strengthData)
                        .slice(0, 3)
                        .map(([name, data], index) => (
                          <Line
                            key={name}
                            type="monotone"
                            data={data}
                            dataKey="weight"
                            name={name}
                            stroke={
                              index === 0
                                ? chartColors.primary
                                : index === 1
                                  ? chartColors.secondary
                                  : chartColors.muted
                            }
                            strokeWidth={2}
                            dot={{ fill: index === 0 ? chartColors.primary : chartColors.secondary }}
                          />
                        ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground">
                    Mejores Marcas
                  </h3>
                  {topExercises.map((exercise) => (
                    <div
                      key={exercise.name}
                      className="flex items-center justify-between rounded-lg bg-secondary/50 p-3"
                    >
                      <span className="text-sm text-foreground">{exercise.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {exercise.current} kg
                        </span>
                        {exercise.change > 0 && (
                          <span className="flex items-center text-xs text-success">
                            <ArrowUp className="h-3 w-3" />+{exercise.change}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <Dumbbell className="mb-2 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">Sin registros de fuerza</p>
                <p className="text-sm text-muted-foreground">
                  Completa entrenamientos para ver tu progreso
                </p>
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 font-semibold text-foreground">Comparacion Mensual</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-secondary/50 p-4 text-center">
              <p className="text-sm text-muted-foreground">Este mes</p>
              <p className="text-2xl font-bold text-foreground">
                {weightHistory.length > 0
                  ? weightHistory[weightHistory.length - 1].weight
                  : profile.currentWeight}{' '}
                kg
              </p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-4 text-center">
              <p className="text-sm text-muted-foreground">Mes anterior</p>
              <p className="text-2xl font-bold text-foreground">
                {weightHistory.length > 1
                  ? weightHistory[0].weight
                  : profile.currentWeight}{' '}
                kg
              </p>
            </div>
          </div>
        </div>

        {showAddWeight && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="mx-4 w-full max-w-sm rounded-xl bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold text-foreground">
                Registrar Peso
              </h2>
              <Input
                type="number"
                placeholder="Tu peso en kg"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="mb-4 text-center text-2xl"
                step="0.1"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setShowAddWeight(false)}
                >
                  Cancelar
                </Button>
                <Button className="flex-1" onClick={handleAddWeight}>
                  Guardar
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  )
}
