"use client"

import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { Check, ChevronDown, ChevronUp, Dumbbell, Minus, Plus, Loader2 } from "lucide-react"
import type { ExerciseLog } from "@/hooks/use-fitness-data"

interface WorkoutTrackerProps {
  exerciseLogs: ExerciseLog[]
  onExerciseUpdate: (exercise: ExerciseLog) => void
  syncing?: boolean
}

interface WorkoutDay {
  id: string
  name: string
  shortName: string
  muscleGroups: string[]
  exercises: { name: string; targetSets: number }[]
}

const workoutDays: WorkoutDay[] = [
  {
    id: "push",
    name: "Push Day",
    shortName: "PUSH",
    muscleGroups: ["Pecho", "Hombros", "Triceps"],
    exercises: [
      { name: "Press Banca", targetSets: 4 },
      { name: "Press Inclinado", targetSets: 4 },
      { name: "Press Militar", targetSets: 4 },
      { name: "Elevaciones Laterales", targetSets: 4 },
      { name: "Fondos", targetSets: 3 },
      { name: "Extension Triceps", targetSets: 3 },
    ],
  },
  {
    id: "pull",
    name: "Pull Day",
    shortName: "PULL",
    muscleGroups: ["Espalda", "Biceps", "Rear Delt"],
    exercises: [
      { name: "Dominadas", targetSets: 4 },
      { name: "Remo con Barra", targetSets: 4 },
      { name: "Jalon al Pecho", targetSets: 3 },
      { name: "Face Pulls", targetSets: 4 },
      { name: "Curl Biceps", targetSets: 3 },
      { name: "Curl Martillo", targetSets: 3 },
    ],
  },
  {
    id: "legs",
    name: "Legs Day",
    shortName: "LEGS",
    muscleGroups: ["Cuadriceps", "Isquios", "Gluteos"],
    exercises: [
      { name: "Sentadilla", targetSets: 4 },
      { name: "Prensa", targetSets: 4 },
      { name: "Peso Muerto Rumano", targetSets: 4 },
      { name: "Extension de Piernas", targetSets: 3 },
      { name: "Curl Femoral", targetSets: 3 },
      { name: "Elevacion de Talones", targetSets: 4 },
    ],
  },
  {
    id: "upper",
    name: "Upper Body",
    shortName: "UPPER",
    muscleGroups: ["Pecho", "Espalda", "Hombros", "Brazos"],
    exercises: [
      { name: "Press Banca UB", targetSets: 3 },
      { name: "Remo con Mancuernas", targetSets: 3 },
      { name: "Press con Mancuernas", targetSets: 3 },
      { name: "Jalon al Pecho UB", targetSets: 3 },
      { name: "Curl Biceps UB", targetSets: 3 },
      { name: "Extension Triceps UB", targetSets: 3 },
    ],
  },
  {
    id: "lower",
    name: "Lower Body",
    shortName: "LOWER",
    muscleGroups: ["Cuadriceps", "Isquios", "Gluteos", "Core"],
    exercises: [
      { name: "Peso Muerto", targetSets: 4 },
      { name: "Sentadilla Bulgara", targetSets: 3 },
      { name: "Hip Thrust", targetSets: 4 },
      { name: "Prensa LB", targetSets: 3 },
      { name: "Curl Femoral LB", targetSets: 3 },
      { name: "Plancha", targetSets: 3 },
    ],
  },
]

export function WorkoutTracker({ exerciseLogs, onExerciseUpdate, syncing }: WorkoutTrackerProps) {
  const [expandedDay, setExpandedDay] = useState<string | null>("push")
  const today = new Date().toISOString().split("T")[0]

  const getExerciseLog = (dayId: string, exerciseName: string, targetSets: number): ExerciseLog => {
    const existing = exerciseLogs.find(
      (e) => e.exercise_name === exerciseName && e.workout_type === dayId
    )
    return existing || {
      date: today,
      exercise_name: exerciseName,
      workout_type: dayId,
      target_sets: targetSets,
      completed_sets: 0,
    }
  }

  const updateExerciseSets = (dayId: string, exerciseName: string, targetSets: number, change: number) => {
    const current = getExerciseLog(dayId, exerciseName, targetSets)
    const newCompleted = Math.max(0, Math.min(targetSets, current.completed_sets + change))
    onExerciseUpdate({ ...current, completed_sets: newCompleted })
  }

  const getDayStats = (day: WorkoutDay) => {
    let completed = 0
    let total = 0
    day.exercises.forEach((ex) => {
      const log = getExerciseLog(day.id, ex.name, ex.targetSets)
      completed += log.completed_sets
      total += ex.targetSets
    })
    return { completed, total, isComplete: completed >= total }
  }

  // Calculate weekly volume per muscle group
  const weeklyVolume = useMemo(() => {
    const volumeByGroup: Record<string, number> = {}
    workoutDays.forEach((day) => {
      const setsPerGroup = Math.floor(
        day.exercises.reduce((acc, e) => acc + e.targetSets, 0) / day.muscleGroups.length
      )
      day.muscleGroups.forEach((group) => {
        volumeByGroup[group] = (volumeByGroup[group] || 0) + setsPerGroup
      })
    })
    return volumeByGroup
  }, [])

  return (
    <div className="space-y-4">
      {/* Sync Indicator */}
      {syncing && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>Sincronizando...</span>
        </div>
      )}

      {/* Weekly Volume Summary */}
      <div className="bg-card p-4 rounded-xl border border-border">
        <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Volumen Semanal por Grupo (12-22 series optimas)
        </h4>
        <div className="flex flex-wrap gap-2">
          {Object.entries(weeklyVolume).map(([group, sets]) => (
            <div
              key={group}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium",
                sets >= 12 && sets <= 22
                  ? "bg-[oklch(0.65_0.20_140/0.2)] text-[oklch(0.75_0.20_140)] border border-[oklch(0.65_0.20_140/0.3)]"
                  : sets < 12
                  ? "bg-accent/20 text-accent border border-accent/30"
                  : "bg-destructive/20 text-destructive border border-destructive/30"
              )}
            >
              {group}: {sets}
            </div>
          ))}
        </div>
      </div>

      {/* Workout Days */}
      <div className="space-y-2">
        {workoutDays.map((day, dayIndex) => {
          const stats = getDayStats(day)

          return (
            <div
              key={day.id}
              className={cn(
                "bg-card rounded-xl border border-border overflow-hidden transition-all",
                stats.isComplete && "border-[oklch(0.65_0.20_140/0.5)]"
              )}
            >
              {/* Day Header */}
              <button
                onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                className="w-full flex items-center justify-between p-4 touch-manipulation"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm",
                      stats.isComplete
                        ? "bg-[oklch(0.65_0.20_140)] text-[oklch(0.1_0_0)]"
                        : "bg-secondary text-foreground"
                    )}
                  >
                    {stats.isComplete ? <Check className="w-5 h-5" /> : `D${dayIndex + 1}`}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{day.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {day.muscleGroups.join(" / ")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-medium tabular-nums">
                      {stats.completed}/{stats.total}
                    </p>
                    <p className="text-xs text-muted-foreground">series</p>
                  </div>
                  {expandedDay === day.id ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {/* Exercises */}
              {expandedDay === day.id && (
                <div className="px-4 pb-4 space-y-2">
                  {day.exercises.map((exercise) => {
                    const log = getExerciseLog(day.id, exercise.name, exercise.targetSets)
                    const isComplete = log.completed_sets >= exercise.targetSets

                    return (
                      <div
                        key={exercise.name}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg bg-secondary/50",
                          isComplete && "bg-[oklch(0.65_0.20_140/0.1)]"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Dumbbell
                            className={cn(
                              "w-4 h-4",
                              isComplete
                                ? "text-[oklch(0.65_0.20_140)]"
                                : "text-muted-foreground"
                            )}
                          />
                          <span className="text-sm font-medium">{exercise.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateExerciseSets(day.id, exercise.name, exercise.targetSets, -1)}
                            className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary hover:bg-secondary/80 touch-manipulation transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-bold tabular-nums">
                            {log.completed_sets}/{exercise.targetSets}
                          </span>
                          <button
                            onClick={() => updateExerciseSets(day.id, exercise.name, exercise.targetSets, 1)}
                            className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 touch-manipulation transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
