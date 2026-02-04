'use client'

import { useEffect, useState } from 'react'
import { Flame, Zap, Target, Trophy } from 'lucide-react'

const messages = [
  { text: 'Cada repeticion te acerca a tu objetivo', icon: Target },
  { text: 'La constancia supera al talento', icon: Flame },
  { text: 'Hoy es un buen dia para ser mejor', icon: Zap },
  { text: 'Tu unico limite eres tu mismo', icon: Trophy },
  { text: 'El dolor es temporal, los resultados son permanentes', icon: Flame },
  { text: 'No cuentes los dias, haz que los dias cuenten', icon: Target },
  { text: 'La disciplina es el puente entre metas y logros', icon: Trophy },
  { text: 'Un pequeno progreso cada dia suma grandes resultados', icon: Zap },
]

interface MotivationalMessageProps {
  streak?: number
}

export function MotivationalMessage({ streak = 0 }: MotivationalMessageProps) {
  const [message, setMessage] = useState(messages[0])

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * messages.length)
    setMessage(messages[randomIndex])
  }, [])

  const Icon = message.icon

  return (
    <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 to-primary/5 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/20">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-foreground">{message.text}</p>
          {streak > 0 && (
            <p className="mt-1 flex items-center gap-1 text-sm text-primary">
              <Flame className="h-4 w-4" />
              {streak} dias de racha
            </p>
          )}
        </div>
      </div>
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary/5" />
    </div>
  )
}
