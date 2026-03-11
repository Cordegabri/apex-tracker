"use client"

import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import type { Phase, DailyMacros } from "@/hooks/use-fitness-data"

interface PhaseSelectorProps {
  phase: Phase
  macros: DailyMacros | null
  onPhaseChange: (phase: Phase) => void
  onMacrosChange: (macros: Partial<DailyMacros>) => void
  syncing?: boolean
}

const phaseData = {
  volumen: {
    label: "Volumen Limpio",
    calories: 3000,
    protein: 160,
    fat: 85,
    carbs: 400,
    surplus: "+10%",
    icon: TrendingUp,
  },
  definicion: {
    label: "Definicion",
    calories: 2182,
    protein: 210,
    fat: 55,
    carbs: 212,
    deficit: "-20%",
    icon: TrendingDown,
  },
}

export function PhaseSelector({ phase, macros, onPhaseChange, onMacrosChange, syncing }: PhaseSelectorProps) {
  const currentPhase = phaseData[phase]
  const consumed = macros || {
    consumed_calories: 0,
    consumed_protein: 0,
    consumed_fat: 0,
    consumed_carbs: 0,
  }

  return (
    <div className="space-y-4">
      {/* Sync Indicator */}
      {syncing && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>Sincronizando...</span>
        </div>
      )}

      {/* Phase Toggle */}
      <div className="flex gap-2 p-1 bg-secondary rounded-xl">
        <button
          onClick={() => onPhaseChange("volumen")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-300 touch-manipulation",
            phase === "volumen"
              ? "bg-[oklch(0.65_0.20_140)] text-[oklch(0.1_0_0)] shadow-lg shadow-[oklch(0.65_0.20_140/0.3)]"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <TrendingUp className="w-5 h-5" />
          <span>Volumen</span>
        </button>
        <button
          onClick={() => onPhaseChange("definicion")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-300 touch-manipulation",
            phase === "definicion"
              ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <TrendingDown className="w-5 h-5" />
          <span>Definicion</span>
        </button>
      </div>

      {/* Macro Display */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MacroCard
          label="Calorias"
          target={currentPhase.calories}
          consumed={consumed.consumed_calories}
          unit="kcal"
          highlight
          onUpdate={(v) => onMacrosChange({ consumed_calories: v })}
        />
        <MacroCard
          label="Proteina"
          target={currentPhase.protein}
          consumed={consumed.consumed_protein}
          unit="g"
          color="text-[oklch(0.75_0.15_180)]"
          onUpdate={(v) => onMacrosChange({ consumed_protein: v })}
        />
        <MacroCard
          label="Grasas"
          target={currentPhase.fat}
          consumed={consumed.consumed_fat}
          unit="g"
          color="text-accent"
          onUpdate={(v) => onMacrosChange({ consumed_fat: v })}
        />
        <MacroCard
          label="Carbos"
          target={currentPhase.carbs}
          consumed={consumed.consumed_carbs}
          unit="g"
          color="text-[oklch(0.65_0.20_140)]"
          onUpdate={(v) => onMacrosChange({ consumed_carbs: v })}
        />
      </div>

      {/* Macro Progress Bars */}
      <div className="bg-card p-4 rounded-xl border border-border space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Progreso del Dia
        </h4>
        <div className="space-y-2">
          <MacroBar
            label="Proteina"
            consumed={consumed.consumed_protein}
            target={currentPhase.protein}
            color="bg-primary"
          />
          <MacroBar
            label="Grasas"
            consumed={consumed.consumed_fat}
            target={currentPhase.fat}
            color="bg-accent"
          />
          <MacroBar
            label="Carbohidratos"
            consumed={consumed.consumed_carbs}
            target={currentPhase.carbs}
            color="bg-[oklch(0.65_0.20_140)]"
          />
        </div>
      </div>
    </div>
  )
}

function MacroCard({
  label,
  target,
  consumed,
  unit,
  highlight = false,
  color = "text-foreground",
  onUpdate,
}: {
  label: string
  target: number
  consumed: number
  unit: string
  highlight?: boolean
  color?: string
  onUpdate: (value: number) => void
}) {
  const percentage = Math.round((consumed / target) * 100)
  
  return (
    <div
      className={cn(
        "p-4 rounded-xl border border-border bg-card transition-all",
        highlight && "border-primary/50 bg-primary/5"
      )}
    >
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
        {label}
      </p>
      <div className="flex items-baseline gap-1">
        <input
          type="number"
          value={consumed}
          onChange={(e) => onUpdate(Math.max(0, parseInt(e.target.value) || 0))}
          className={cn(
            "w-16 bg-transparent text-2xl font-bold tabular-nums focus:outline-none focus:ring-1 focus:ring-primary rounded",
            color
          )}
        />
        <span className="text-sm text-muted-foreground">
          / {target}{unit}
        </span>
      </div>
      <div className="mt-2 h-1 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            percentage >= 100 ? "bg-[oklch(0.65_0.20_140)]" : "bg-primary"
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-1">{percentage}%</p>
    </div>
  )
}

function MacroBar({
  label,
  consumed,
  target,
  color,
}: {
  label: string
  consumed: number
  target: number
  color: string
}) {
  const percentage = Math.round((consumed / target) * 100)

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{consumed}/{target}g ({percentage}%)</span>
      </div>
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  )
}
