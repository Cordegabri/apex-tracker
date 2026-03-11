"use client"

import { cn } from "@/lib/utils"
import { Activity, Moon, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react"
import type { RecoveryLog } from "@/hooks/use-fitness-data"

interface RecoveryMonitorProps {
  recoveryLog: RecoveryLog | null
  onRecoveryUpdate: (recovery: Partial<RecoveryLog>) => void
  syncing?: boolean
}

const mockHistory = [
  { hrv: 65, sleepHours: 8.0, date: "Lun" },
  { hrv: 58, sleepHours: 7.0, date: "Mar" },
  { hrv: 72, sleepHours: 8.5, date: "Mie" },
  { hrv: 45, sleepHours: 5.5, date: "Jue" },
  { hrv: 68, sleepHours: 7.8, date: "Vie" },
  { hrv: 75, sleepHours: 9.0, date: "Sab" },
]

export function RecoveryMonitor({ recoveryLog, onRecoveryUpdate, syncing }: RecoveryMonitorProps) {
  const hrv = recoveryLog?.hrv_rmssd ?? 65
  const sleepHours = recoveryLog?.sleep_hours ?? 7.5

  const getHrvStatus = (value: number) => {
    if (value >= 65) return { status: "Optimo", color: "text-[oklch(0.65_0.20_140)]", icon: TrendingUp }
    if (value >= 50) return { status: "Normal", color: "text-accent", icon: Minus }
    return { status: "Bajo", color: "text-destructive", icon: TrendingDown }
  }

  const getSleepStatus = (hours: number) => {
    if (hours >= 7.5 && hours <= 9) return { status: "Optimo", color: "text-[oklch(0.65_0.20_140)]" }
    if (hours >= 6.5 && hours < 7.5) return { status: "Adecuado", color: "text-accent" }
    return { status: "Insuficiente", color: "text-destructive" }
  }

  const hrvStatus = getHrvStatus(hrv)
  const sleepStatus = getSleepStatus(sleepHours)
  const HrvIcon = hrvStatus.icon

  const recoveryScore = Math.round(
    (Math.min(hrv, 80) / 80) * 50 + (Math.min(sleepHours, 9) / 9) * 50
  )

  return (
    <div className="space-y-4">
      {/* Sync Indicator */}
      {syncing && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>Sincronizando...</span>
        </div>
      )}

      {/* Recovery Score */}
      <div className="bg-card rounded-xl border border-border p-6 text-center">
        <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">
          Indice de Recuperacion
        </p>
        <div className="relative inline-flex items-center justify-center">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-secondary"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={2 * Math.PI * 56}
              strokeDashoffset={2 * Math.PI * 56 * (1 - recoveryScore / 100)}
              className={cn(
                "transition-all duration-700",
                recoveryScore >= 80
                  ? "text-[oklch(0.65_0.20_140)]"
                  : recoveryScore >= 60
                  ? "text-accent"
                  : "text-destructive"
              )}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-4xl font-bold tabular-nums">{recoveryScore}</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {recoveryScore >= 80
            ? "Listo para alta intensidad"
            : recoveryScore >= 60
            ? "Entrena con moderacion"
            : "Considera un dia de descanso"}
        </p>
      </div>

      {/* Input Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* HRV Input */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              <span className="font-medium">HRV (RMSSD)</span>
            </div>
            <div className={cn("flex items-center gap-1 text-sm font-medium", hrvStatus.color)}>
              <HrvIcon className="w-4 h-4" />
              {hrvStatus.status}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="20"
              max="100"
              value={hrv}
              onChange={(e) => onRecoveryUpdate({ hrv_rmssd: Number(e.target.value) })}
              className="flex-1 h-2 bg-secondary rounded-full appearance-none cursor-pointer accent-primary"
            />
            <div className="w-16 text-right">
              <input
                type="number"
                min="20"
                max="100"
                value={hrv}
                onChange={(e) => onRecoveryUpdate({ hrv_rmssd: Number(e.target.value) })}
                className="w-full bg-secondary text-center rounded-lg py-2 font-bold text-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="text-xs text-muted-foreground">ms</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Medir en ayunas, antes de levantarse
          </p>
        </div>

        {/* Sleep Input */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Moon className="w-5 h-5 text-accent" />
              <span className="font-medium">Horas de Sueno</span>
            </div>
            <div className={cn("text-sm font-medium", sleepStatus.color)}>
              {sleepStatus.status}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="4"
              max="12"
              step="0.5"
              value={sleepHours}
              onChange={(e) => onRecoveryUpdate({ sleep_hours: Number(e.target.value) })}
              className="flex-1 h-2 bg-secondary rounded-full appearance-none cursor-pointer accent-accent"
            />
            <div className="w-16 text-right">
              <input
                type="number"
                min="4"
                max="12"
                step="0.5"
                value={sleepHours}
                onChange={(e) => onRecoveryUpdate({ sleep_hours: Number(e.target.value) })}
                className="w-full bg-secondary text-center rounded-lg py-2 font-bold text-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <span className="text-xs text-muted-foreground">h</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Objetivo: 7.5 - 9 horas
          </p>
        </div>
      </div>

      {/* Weekly Trend */}
      <div className="bg-card rounded-xl border border-border p-4">
        <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
          Tendencia Semanal
        </h4>
        <div className="flex items-end justify-between gap-2 h-24">
          {mockHistory.map((day, index) => {
            const height = (day.hrv / 80) * 100
            const isGood = day.hrv >= 65

            return (
              <div key={index} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={cn(
                    "w-full rounded-t-md transition-all",
                    isGood
                      ? "bg-[oklch(0.65_0.20_140)]"
                      : day.hrv >= 50
                      ? "bg-accent"
                      : "bg-destructive"
                  )}
                  style={{ height: `${height}%` }}
                />
                <span className="text-xs text-muted-foreground">{day.date}</span>
              </div>
            )
          })}
        </div>
        <div className="flex justify-between mt-4 text-xs text-muted-foreground">
          <span>HRV promedio: {Math.round(mockHistory.reduce((a, b) => a + b.hrv, 0) / mockHistory.length)} ms</span>
          <span>Sueno promedio: {(mockHistory.reduce((a, b) => a + b.sleepHours, 0) / mockHistory.length).toFixed(1)} h</span>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-secondary/50 rounded-xl p-4 border border-border">
        <h4 className="font-medium text-sm mb-2">Ciencia de la Recuperacion</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>- La privacion de sueno reduce la MPS hasta un 18%</li>
          <li>- HRV baja indica fatiga acumulada del SNC</li>
          <li>- Correlacion directa entre HRV y niveles de inflamacion (IL-6)</li>
        </ul>
      </div>
    </div>
  )
}
