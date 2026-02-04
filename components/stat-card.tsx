import React from "react"
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  unit?: string
  change?: number
  changeLabel?: string
  icon?: React.ReactNode
  className?: string
}

export function StatCard({
  title,
  value,
  unit,
  change,
  changeLabel,
  icon,
  className,
}: StatCardProps) {
  const getTrendIcon = () => {
    if (change === undefined) return null
    if (change > 0) return <TrendingUp className="h-3 w-3 text-success" />
    if (change < 0) return <TrendingDown className="h-3 w-3 text-destructive" />
    return <Minus className="h-3 w-3 text-muted-foreground" />
  }

  const getTrendColor = () => {
    if (change === undefined) return ''
    if (change > 0) return 'text-success'
    if (change < 0) return 'text-destructive'
    return 'text-muted-foreground'
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-foreground">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
      {change !== undefined && (
        <div className={cn('mt-1 flex items-center gap-1 text-xs', getTrendColor())}>
          {getTrendIcon()}
          <span>
            {change > 0 ? '+' : ''}
            {change}
            {changeLabel && ` ${changeLabel}`}
          </span>
        </div>
      )}
    </div>
  )
}
