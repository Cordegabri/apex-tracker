"use client"

import { useState, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"
import { Check, Play, Pause, RotateCcw, Timer, Pill, Moon, Bone, Loader2 } from "lucide-react"
import type { SupplementLog } from "@/hooks/use-fitness-data"

interface SupplementProtocolProps {
  supplementLogs: SupplementLog[]
  onSupplementUpdate: (supplement: SupplementLog) => void
  syncing?: boolean
}

interface SupplementConfig {
  id: string
  name: string
  dose: string
  timing: string
  icon: React.ElementType
  hasTimer?: boolean
  timerMinutes?: number
}

const supplementConfigs: SupplementConfig[] = [
  {
    id: "creatina",
    name: "Creatina Monohidrato",
    dose: "5g",
    timing: "Post-entreno o manana",
    icon: Pill,
  },
  {
    id: "proteina",
    name: "Proteina de Suero",
    dose: "30-40g",
    timing: "Pre-sueno",
    icon: Moon,
  },
  {
    id: "colageno",
    name: "Colageno + Vitamina C",
    dose: "15g + 100mg",
    timing: "30 min pre-entreno",
    icon: Bone,
    hasTimer: true,
    timerMinutes: 30,
  },
]

export function SupplementProtocol({ supplementLogs, onSupplementUpdate, syncing }: SupplementProtocolProps) {
  const [activeTimer, setActiveTimer] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [isRunning, setIsRunning] = useState(false)
  const today = new Date().toISOString().split("T")[0]

  const getSupplementLog = (config: SupplementConfig): SupplementLog => {
    const existing = supplementLogs.find((s) => s.supplement_id === config.id)
    return existing || {
      date: today,
      supplement_id: config.id,
      supplement_name: config.name,
      dose: config.dose,
      taken: false,
    }
  }

  const toggleSupplement = (config: SupplementConfig) => {
    const current = getSupplementLog(config)
    onSupplementUpdate({ ...current, taken: !current.taken })
  }

  const startTimer = useCallback((id: string, minutes: number) => {
    setActiveTimer(id)
    setTimeRemaining(minutes * 60)
    setIsRunning(true)
  }, [])

  const pauseTimer = () => {
    setIsRunning(false)
  }

  const resumeTimer = () => {
    setIsRunning(true)
  }

  const resetTimer = (minutes: number) => {
    setTimeRemaining(minutes * 60)
    setIsRunning(false)
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            // Vibrate if available
            if (navigator.vibrate) {
              navigator.vibrate([200, 100, 200, 100, 200])
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeRemaining])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const completedCount = supplementConfigs.filter((c) => getSupplementLog(c).taken).length

  return (
    <div className="space-y-4">
      {/* Sync Indicator */}
      {syncing && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>Sincronizando...</span>
        </div>
      )}

      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Protocolo Diario</p>
          <p className="text-2xl font-bold tabular-nums">
            {completedCount}/{supplementConfigs.length}
          </p>
        </div>
        <div className="flex gap-1">
          {supplementConfigs.map((config) => (
            <div
              key={config.id}
              className={cn(
                "w-3 h-3 rounded-full transition-all",
                getSupplementLog(config).taken ? "bg-[oklch(0.65_0.20_140)]" : "bg-secondary"
              )}
            />
          ))}
        </div>
      </div>

      {/* Supplement Cards */}
      <div className="space-y-3">
        {supplementConfigs.map((config) => {
          const Icon = config.icon
          const log = getSupplementLog(config)
          const isTimerActive = activeTimer === config.id

          return (
            <div
              key={config.id}
              className={cn(
                "bg-card rounded-xl border border-border p-4 transition-all",
                log.taken && "border-[oklch(0.65_0.20_140/0.5)] bg-[oklch(0.65_0.20_140/0.05)]"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleSupplement(config)}
                    className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center transition-all touch-manipulation",
                      log.taken
                        ? "bg-[oklch(0.65_0.20_140)] text-[oklch(0.1_0_0)]"
                        : "bg-secondary text-foreground hover:bg-secondary/80"
                    )}
                  >
                    {log.taken ? (
                      <Check className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </button>
                  <div>
                    <p className="font-semibold">{config.name}</p>
                    <p className="text-sm text-primary font-medium">{config.dose}</p>
                    <p className="text-xs text-muted-foreground">{config.timing}</p>
                  </div>
                </div>

                {config.hasTimer && (
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-accent" />
                  </div>
                )}
              </div>

              {/* Timer UI for Collagen */}
              {config.hasTimer && (
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "text-3xl font-bold font-mono tabular-nums",
                          isTimerActive && timeRemaining <= 60 && timeRemaining > 0
                            ? "text-accent animate-pulse"
                            : isTimerActive && timeRemaining === 0
                            ? "text-[oklch(0.65_0.20_140)]"
                            : "text-foreground"
                        )}
                      >
                        {isTimerActive ? formatTime(timeRemaining) : "30:00"}
                      </div>
                      {isTimerActive && timeRemaining === 0 && (
                        <span className="text-sm text-[oklch(0.65_0.20_140)] font-medium">
                          LISTO PARA ENTRENAR
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {!isTimerActive || timeRemaining === 0 ? (
                        <button
                          onClick={() => startTimer(config.id, config.timerMinutes || 30)}
                          className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center touch-manipulation hover:bg-primary/90 transition-colors"
                        >
                          <Play className="w-5 h-5 ml-0.5" />
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={isRunning ? pauseTimer : resumeTimer}
                            className="w-12 h-12 rounded-xl bg-secondary text-foreground flex items-center justify-center touch-manipulation hover:bg-secondary/80 transition-colors"
                          >
                            {isRunning ? (
                              <Pause className="w-5 h-5" />
                            ) : (
                              <Play className="w-5 h-5 ml-0.5" />
                            )}
                          </button>
                          <button
                            onClick={() => resetTimer(config.timerMinutes || 30)}
                            className="w-12 h-12 rounded-xl bg-secondary text-foreground flex items-center justify-center touch-manipulation hover:bg-secondary/80 transition-colors"
                          >
                            <RotateCcw className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {isTimerActive && (
                    <div className="mt-3 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all duration-1000"
                        style={{
                          width: `${
                            ((config.timerMinutes! * 60 - timeRemaining) /
                              (config.timerMinutes! * 60)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
