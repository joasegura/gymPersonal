'use client'

import React from "react"

import { useState, useRef } from 'react'
import { useGymData } from '@/hooks/use-gym-data'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  User,
  Ruler,
  Scale,
  Target,
  Calendar,
  Pill,
  Apple,
  Download,
  Upload,
  Trophy,
  Edit2,
  Check,
  X,
} from 'lucide-react'
import type { UserProfile } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function ProfilePage() {
  const {
    profile,
    setProfile,
    achievements,
    sessions,
    exportData,
    importData,
    isLoaded,
  } = useGymData()

  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState<UserProfile>(profile)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const handleSave = () => {
    setProfile(editedProfile)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedProfile(profile)
    setIsEditing(false)
  }

  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gymtrack-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        if (importData(content)) {
          alert('Datos importados correctamente')
          window.location.reload()
        } else {
          alert('Error al importar datos')
        }
      }
      reader.readAsText(file)
    }
  }

  const unlockedAchievements = achievements.filter((a) => a.unlockedAt)
  const totalSessions = sessions.length

  const getAchievementIcon = (icon: string) => {
    switch (icon) {
      case 'trophy':
        return <Trophy className="h-5 w-5" />
      case 'calendar':
        return <Calendar className="h-5 w-5" />
      case 'flame':
        return <Target className="h-5 w-5" />
      case 'trending-up':
        return <Scale className="h-5 w-5" />
      case 'scale':
        return <Scale className="h-5 w-5" />
      default:
        return <Trophy className="h-5 w-5" />
    }
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="mx-auto max-w-lg px-4 py-6">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Mi Perfil</h1>
            <p className="text-sm text-muted-foreground">
              Gestiona tu informacion personal
            </p>
          </div>
          {!isEditing ? (
            <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
              <Edit2 className="h-4 w-4" />
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
              <Button size="icon" onClick={handleSave}>
                <Check className="h-4 w-4" />
              </Button>
            </div>
          )}
        </header>

        <div className="mb-6 flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
            <User className="h-8 w-8 text-primary-foreground" />
          </div>
          <div className="flex-1">
            {isEditing ? (
              <Input
                value={editedProfile.name}
                onChange={(e) =>
                  setEditedProfile((prev) => ({ ...prev, name: e.target.value }))
                }
                className="mb-1 text-lg font-bold"
              />
            ) : (
              <h2 className="text-lg font-bold text-foreground">{profile.name}</h2>
            )}
            <p className="text-sm text-muted-foreground">
              {totalSessions} entrenamientos completados
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 font-semibold text-foreground">Datos Fisicos</h3>
          <div className="space-y-4">
            <ProfileField
              icon={<Calendar className="h-4 w-4" />}
              label="Edad"
              value={`${profile.age} anos`}
              isEditing={isEditing}
              editValue={editedProfile.age}
              onEdit={(val) =>
                setEditedProfile((prev) => ({ ...prev, age: Number(val) }))
              }
              type="number"
            />
            <ProfileField
              icon={<Ruler className="h-4 w-4" />}
              label="Altura"
              value={`${profile.height} cm`}
              isEditing={isEditing}
              editValue={editedProfile.height}
              onEdit={(val) =>
                setEditedProfile((prev) => ({ ...prev, height: Number(val) }))
              }
              type="number"
            />
            <ProfileField
              icon={<Scale className="h-4 w-4" />}
              label="Peso Actual"
              value={`${profile.currentWeight} kg`}
              isEditing={isEditing}
              editValue={editedProfile.currentWeight}
              onEdit={(val) =>
                setEditedProfile((prev) => ({ ...prev, currentWeight: Number(val) }))
              }
              type="number"
            />
            <ProfileField
              icon={<Target className="h-4 w-4" />}
              label="Peso Objetivo"
              value={`${profile.targetWeight} kg`}
              isEditing={isEditing}
              editValue={editedProfile.targetWeight}
              onEdit={(val) =>
                setEditedProfile((prev) => ({ ...prev, targetWeight: Number(val) }))
              }
              type="number"
            />
            <ProfileField
              icon={<Calendar className="h-4 w-4" />}
              label="Dias de Entrenamiento"
              value={`${profile.trainingDays} dias/semana`}
              isEditing={isEditing}
              editValue={editedProfile.trainingDays}
              onEdit={(val) =>
                setEditedProfile((prev) => ({ ...prev, trainingDays: Number(val) }))
              }
              type="number"
            />
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 font-semibold text-foreground">Objetivo</h3>
          {isEditing ? (
            <Input
              value={editedProfile.goal}
              onChange={(e) =>
                setEditedProfile((prev) => ({ ...prev, goal: e.target.value }))
              }
            />
          ) : (
            <p className="text-foreground">{profile.goal}</p>
          )}
        </div>

        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 font-semibold text-foreground">Suplementos</h3>
          <div className="flex flex-wrap gap-2">
            {profile.supplements.map((supplement) => (
              <span
                key={supplement}
                className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-foreground"
              >
                <Pill className="h-3 w-3" />
                {supplement}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 font-semibold text-foreground">
            Restricciones Alimenticias
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.dietaryRestrictions.map((restriction) => (
              <span
                key={restriction}
                className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-foreground"
              >
                <Apple className="h-3 w-3" />
                {restriction}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 font-semibold text-foreground">Logros</h3>
          {achievements.length > 0 ? (
            <div className="space-y-3">
              {achievements.map((achievement) => {
                const progress = Math.min(
                  (achievement.progress / achievement.target) * 100,
                  100
                )
                const isUnlocked = !!achievement.unlockedAt

                return (
                  <div
                    key={achievement.id}
                    className={cn(
                      'flex items-center gap-3 rounded-lg p-3',
                      isUnlocked ? 'bg-primary/10' : 'bg-secondary/50'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full',
                        isUnlocked ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                      )}
                    >
                      {getAchievementIcon(achievement.icon)}
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          'text-sm font-medium',
                          isUnlocked ? 'text-foreground' : 'text-muted-foreground'
                        )}
                      >
                        {achievement.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {achievement.description}
                      </p>
                      {!isUnlocked && (
                        <div className="mt-1">
                          <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {achievement.progress}/{achievement.target}
                          </p>
                        </div>
                      )}
                    </div>
                    {isUnlocked && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">
              Completa entrenamientos para desbloquear logros
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-4 font-semibold text-foreground">Datos</h3>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Button
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              Importar
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}

interface ProfileFieldProps {
  icon: React.ReactNode
  label: string
  value: string
  isEditing: boolean
  editValue: number | string
  onEdit: (value: string) => void
  type?: string
}

function ProfileField({
  icon,
  label,
  value,
  isEditing,
  editValue,
  onEdit,
  type = 'text',
}: ProfileFieldProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      {isEditing ? (
        <Input
          type={type}
          value={editValue}
          onChange={(e) => onEdit(e.target.value)}
          className="w-24 text-right"
        />
      ) : (
        <span className="font-medium text-foreground">{value}</span>
      )}
    </div>
  )
}
