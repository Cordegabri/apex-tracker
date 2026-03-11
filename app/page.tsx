"use client"

import { cn } from "@/lib/utils"
import { PhaseSelector } from "@/components/fitness/phase-selector"
import { WorkoutTracker } from "@/components/fitness/workout-tracker"
import { SupplementProtocol } from "@/components/fitness/supplement-protocol"
import { RecoveryMonitor } from "@/components/fitness/recovery-monitor"
import { useFitnessData } from "@/hooks/use-fitness-data"
import {
  Utensils,
  Dumbbell,
  Pill,
  Heart,
  User,
  Zap,
  LogOut,
  Cloud,
  CloudOff,
  RefreshCw,
  Loader2,
} from "lucide-react"
import { useState } from "react"
import Link from "next/link"

type Tab = "nutrition" | "workout" | "supplements" | "recovery"

const tabs = [
  { id: "nutrition" as Tab, label: "Nutricion", icon: Utensils },
  { id: "workout" as Tab, label: "Entreno", icon: Dumbbell },
  { id: "supplements" as Tab, label: "Supps", icon: Pill },
  { id: "recovery" as Tab, label: "Recup", icon: Heart },
]

export default function FitnessTracker() {
  const [activeTab, setActiveTab] = useState<Tab>("nutrition")
  
  const {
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
    refresh,
  } = useFitnessData()

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
          <p className="text-muted-foreground">Cargando APEX Tracker...</p>
        </div>
      </div>
    )
  }

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center">
              <Zap className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">APEX Tracker</h1>
            <p className="text-muted-foreground">
              Sistema de seguimiento hiper-personalizado para atletas avanzados
            </p>
          </div>

          <div className="space-y-4 bg-card rounded-2xl p-6 border border-border">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-left">
                <Cloud className="w-5 h-5 text-primary" />
                <span className="text-sm text-foreground">Sincronizacion en tiempo real</span>
              </div>
              <div className="flex items-center gap-3 text-left">
                <Dumbbell className="w-5 h-5 text-primary" />
                <span className="text-sm text-foreground">Rutina PPLUL personalizada</span>
              </div>
              <div className="flex items-center gap-3 text-left">
                <Heart className="w-5 h-5 text-primary" />
                <span className="text-sm text-foreground">Monitor de recuperacion HRV</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/auth/login"
              className="w-full py-4 px-6 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors"
            >
              Iniciar Sesion
            </Link>
            <Link
              href="/auth/sign-up"
              className="w-full py-4 px-6 bg-secondary text-secondary-foreground rounded-xl font-semibold hover:bg-secondary/80 transition-colors"
            >
              Crear Cuenta
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const phase = settings.current_phase
  const isSyncing = syncStatus === "syncing"
  const hasError = syncStatus === "error"

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight">APEX TRACKER</h1>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {isSyncing ? (
                    <>
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Sincronizando...</span>
                    </>
                  ) : hasError ? (
                    <>
                      <CloudOff className="w-3 h-3 text-destructive" />
                      <span className="text-destructive">Error de sync</span>
                    </>
                  ) : (
                    <>
                      <Cloud className="w-3 h-3 text-[oklch(0.65_0.20_140)]" />
                      <span>Sincronizado</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-secondary text-foreground flex items-center gap-2 text-sm">
                <User className="w-4 h-4" />
                <span className="font-medium">76 kg</span>
              </div>
              <div
                className={cn(
                  "px-3 py-1.5 rounded-lg font-medium text-sm",
                  phase === "volumen"
                    ? "bg-[oklch(0.65_0.20_140/0.2)] text-[oklch(0.75_0.20_140)]"
                    : "bg-primary/20 text-primary"
                )}
              >
                {phase === "volumen" ? "BULK" : "CUT"}
              </div>
              <button
                onClick={signOut}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
                title="Cerrar sesion"
              >
                <LogOut className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Profile Banner */}
      <section className="bg-gradient-to-br from-card to-secondary/30 border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Atleta Avanzado</p>
              <h2 className="text-xl font-bold">26 anos / 1.80m / 76kg</h2>
              <p className="text-sm text-muted-foreground mt-1">
                TDEE Mantenimiento: <span className="text-foreground font-medium">2728 kcal</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Fase Actual</p>
              <p
                className={cn(
                  "text-2xl font-bold",
                  phase === "volumen"
                    ? "text-[oklch(0.65_0.20_140)]"
                    : "text-primary"
                )}
              >
                {phase === "volumen" ? "VOLUMEN" : "DEFINICION"}
              </p>
              <p className="text-sm text-muted-foreground">
                {phase === "volumen" ? "+10% superavit" : "-20% deficit"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {activeTab === "nutrition" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-primary" />
                Selector de Fase y Macros
              </h3>
              <PhaseSelector
                phase={phase}
                macros={dailyMacros}
                onPhaseChange={updatePhase}
                onMacrosChange={updateConsumedMacros}
                syncing={isSyncing}
              />
            </div>
          </div>
        )}

        {activeTab === "workout" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-primary" />
                Rutina PPLUL - 5 Dias
              </h3>
              <WorkoutTracker
                exerciseLogs={exerciseLogs}
                onExerciseUpdate={updateExerciseLog}
                syncing={isSyncing}
              />
            </div>
          </div>
        )}

        {activeTab === "supplements" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Pill className="w-5 h-5 text-primary" />
                Protocolo de Suplementos
              </h3>
              <SupplementProtocol
                supplementLogs={supplementLogs}
                onSupplementUpdate={updateSupplementLog}
                syncing={isSyncing}
              />
            </div>
          </div>
        )}

        {activeTab === "recovery" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Monitor de Recuperacion
              </h3>
              <RecoveryMonitor
                recoveryLog={recoveryLog}
                onRecoveryUpdate={updateRecoveryLog}
                syncing={isSyncing}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border safe-area-inset-bottom">
        <div className="max-w-2xl mx-auto px-2">
          <div className="flex items-center justify-around py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all touch-manipulation min-w-[72px]",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-6 h-6 transition-transform",
                      isActive && "scale-110"
                    )}
                  />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>
    </main>
  )
}
