"use client"

import { useCallback, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export type Phase = "volumen" | "definicion"

export interface UserSettings {
  current_phase: Phase
  maintenance_calories: number
}

export interface DailyMacros {
  id?: string
  date: string
  phase: Phase
  target_calories: number
  target_protein: number
  target_fat: number
  target_carbs: number
  consumed_calories: number
  consumed_protein: number
  consumed_fat: number
  consumed_carbs: number
}

export interface ExerciseLog {
  id?: string
  date: string
  exercise_name: string
  workout_type: string
  target_sets: number
  completed_sets: number
  weight_kg?: number
  reps_per_set?: number
}

export interface SupplementLog {
  id?: string
  date: string
  supplement_id: string
  supplement_name: string
  dose: string
  taken: boolean
  taken_at?: string
}

export interface RecoveryLog {
  id?: string
  date: string
  hrv_rmssd?: number
  sleep_hours?: number
  recovery_score?: number
  notes?: string
}

const PHASE_MACROS = {
  volumen: { calories: 3000, protein: 160, fat: 85, carbs: 400 },
  definicion: { calories: 2182, protein: 210, fat: 55, carbs: 212 },
}

export function useFitnessData() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState<UserSettings>({
    current_phase: "volumen",
    maintenance_calories: 2728,
  })
  const [dailyMacros, setDailyMacros] = useState<DailyMacros | null>(null)
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([])
  const [supplementLogs, setSupplementLogs] = useState<SupplementLog[]>([])
  const [recoveryLog, setRecoveryLog] = useState<RecoveryLog | null>(null)
  const [syncStatus, setSyncStatus] = useState<"synced" | "syncing" | "error">("synced")

  const supabase = createClient()
  const today = new Date().toISOString().split("T")[0]

  // Initialize user and data
  useEffect(() => {
    const initUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        await loadAllData(user.id)
      }
      setLoading(false)
    }
    initUser()

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await loadAllData(session.user.id)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Load all data
  const loadAllData = async (userId: string) => {
    setSyncStatus("syncing")
    try {
      await Promise.all([
        loadSettings(userId),
        loadDailyMacros(userId),
        loadExerciseLogs(userId),
        loadSupplementLogs(userId),
        loadRecoveryLog(userId),
      ])
      setSyncStatus("synced")
    } catch (error) {
      console.error("Error loading data:", error)
      setSyncStatus("error")
    }
  }

  // Load user settings
  const loadSettings = async (userId: string) => {
    const { data } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", userId)
      .single()

    if (data) {
      setSettings({
        current_phase: data.current_phase as Phase,
        maintenance_calories: data.maintenance_calories,
      })
    }
  }

  // Load daily macros
  const loadDailyMacros = async (userId: string) => {
    const { data } = await supabase
      .from("daily_macros")
      .select("*")
      .eq("user_id", userId)
      .eq("date", today)
      .single()

    if (data) {
      setDailyMacros(data as DailyMacros)
    } else {
      // Create default macros for today
      const phase = settings.current_phase
      const macros = PHASE_MACROS[phase]
      setDailyMacros({
        date: today,
        phase,
        target_calories: macros.calories,
        target_protein: macros.protein,
        target_fat: macros.fat,
        target_carbs: macros.carbs,
        consumed_calories: 0,
        consumed_protein: 0,
        consumed_fat: 0,
        consumed_carbs: 0,
      })
    }
  }

  // Load exercise logs
  const loadExerciseLogs = async (userId: string) => {
    const { data } = await supabase
      .from("exercise_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", today)

    if (data) {
      setExerciseLogs(data as ExerciseLog[])
    }
  }

  // Load supplement logs
  const loadSupplementLogs = async (userId: string) => {
    const { data } = await supabase
      .from("supplement_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", today)

    if (data) {
      setSupplementLogs(data as SupplementLog[])
    }
  }

  // Load recovery log
  const loadRecoveryLog = async (userId: string) => {
    const { data } = await supabase
      .from("recovery_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", today)
      .single()

    if (data) {
      setRecoveryLog(data as RecoveryLog)
    }
  }

  // Update phase
  const updatePhase = useCallback(async (newPhase: Phase) => {
    if (!user) return

    setSyncStatus("syncing")
    const macros = PHASE_MACROS[newPhase]

    try {
      // Update settings
      await supabase
        .from("user_settings")
        .upsert({
          user_id: user.id,
          current_phase: newPhase,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" })

      // Update or create daily macros
      await supabase
        .from("daily_macros")
        .upsert({
          user_id: user.id,
          date: today,
          phase: newPhase,
          target_calories: macros.calories,
          target_protein: macros.protein,
          target_fat: macros.fat,
          target_carbs: macros.carbs,
          consumed_calories: dailyMacros?.consumed_calories || 0,
          consumed_protein: dailyMacros?.consumed_protein || 0,
          consumed_fat: dailyMacros?.consumed_fat || 0,
          consumed_carbs: dailyMacros?.consumed_carbs || 0,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,date" })

      setSettings(prev => ({ ...prev, current_phase: newPhase }))
      setDailyMacros(prev => prev ? {
        ...prev,
        phase: newPhase,
        target_calories: macros.calories,
        target_protein: macros.protein,
        target_fat: macros.fat,
        target_carbs: macros.carbs,
      } : null)

      setSyncStatus("synced")
    } catch (error) {
      console.error("Error updating phase:", error)
      setSyncStatus("error")
    }
  }, [user, dailyMacros, today])

  // Update consumed macros
  const updateConsumedMacros = useCallback(async (consumed: Partial<DailyMacros>) => {
    if (!user) return

    setSyncStatus("syncing")
    try {
      const macros = PHASE_MACROS[settings.current_phase]
      
      await supabase
        .from("daily_macros")
        .upsert({
          user_id: user.id,
          date: today,
          phase: settings.current_phase,
          target_calories: macros.calories,
          target_protein: macros.protein,
          target_fat: macros.fat,
          target_carbs: macros.carbs,
          consumed_calories: consumed.consumed_calories ?? dailyMacros?.consumed_calories ?? 0,
          consumed_protein: consumed.consumed_protein ?? dailyMacros?.consumed_protein ?? 0,
          consumed_fat: consumed.consumed_fat ?? dailyMacros?.consumed_fat ?? 0,
          consumed_carbs: consumed.consumed_carbs ?? dailyMacros?.consumed_carbs ?? 0,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,date" })

      setDailyMacros(prev => prev ? { ...prev, ...consumed } : null)
      setSyncStatus("synced")
    } catch (error) {
      console.error("Error updating macros:", error)
      setSyncStatus("error")
    }
  }, [user, settings.current_phase, dailyMacros, today])

  // Update exercise log
  const updateExerciseLog = useCallback(async (exercise: ExerciseLog) => {
    if (!user) return

    setSyncStatus("syncing")
    try {
      await supabase
        .from("exercise_logs")
        .upsert({
          user_id: user.id,
          date: today,
          exercise_name: exercise.exercise_name,
          workout_type: exercise.workout_type,
          target_sets: exercise.target_sets,
          completed_sets: exercise.completed_sets,
          weight_kg: exercise.weight_kg,
          reps_per_set: exercise.reps_per_set,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,date,exercise_name" })

      setExerciseLogs(prev => {
        const idx = prev.findIndex(e => e.exercise_name === exercise.exercise_name)
        if (idx >= 0) {
          const updated = [...prev]
          updated[idx] = exercise
          return updated
        }
        return [...prev, exercise]
      })
      setSyncStatus("synced")
    } catch (error) {
      console.error("Error updating exercise:", error)
      setSyncStatus("error")
    }
  }, [user, today])

  // Update supplement log
  const updateSupplementLog = useCallback(async (supplement: SupplementLog) => {
    if (!user) return

    setSyncStatus("syncing")
    try {
      await supabase
        .from("supplement_logs")
        .upsert({
          user_id: user.id,
          date: today,
          supplement_id: supplement.supplement_id,
          supplement_name: supplement.supplement_name,
          dose: supplement.dose,
          taken: supplement.taken,
          taken_at: supplement.taken ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,date,supplement_id" })

      setSupplementLogs(prev => {
        const idx = prev.findIndex(s => s.supplement_id === supplement.supplement_id)
        if (idx >= 0) {
          const updated = [...prev]
          updated[idx] = supplement
          return updated
        }
        return [...prev, supplement]
      })
      setSyncStatus("synced")
    } catch (error) {
      console.error("Error updating supplement:", error)
      setSyncStatus("error")
    }
  }, [user, today])

  // Update recovery log
  const updateRecoveryLog = useCallback(async (recovery: Partial<RecoveryLog>) => {
    if (!user) return

    setSyncStatus("syncing")
    try {
      const updated = {
        user_id: user.id,
        date: today,
        hrv_rmssd: recovery.hrv_rmssd ?? recoveryLog?.hrv_rmssd,
        sleep_hours: recovery.sleep_hours ?? recoveryLog?.sleep_hours,
        recovery_score: recovery.recovery_score ?? recoveryLog?.recovery_score,
        notes: recovery.notes ?? recoveryLog?.notes,
        updated_at: new Date().toISOString(),
      }

      await supabase
        .from("recovery_logs")
        .upsert(updated, { onConflict: "user_id,date" })

      setRecoveryLog(prev => ({ ...prev, ...recovery, date: today }))
      setSyncStatus("synced")
    } catch (error) {
      console.error("Error updating recovery:", error)
      setSyncStatus("error")
    }
  }, [user, recoveryLog, today])

  // Sign out
  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setDailyMacros(null)
    setExerciseLogs([])
    setSupplementLogs([])
    setRecoveryLog(null)
  }, [])

  return {
    user,
    loading,
    syncStatus,
    settings,
    dailyMacros,
    exerciseLogs,
    supplementLogs,
    recoveryLog,
    updatePhase,
    updateConsumedMacros,
    updateExerciseLog,
    updateSupplementLog,
    updateRecoveryLog,
    signOut,
    refresh: () => user && loadAllData(user.id),
  }
}
