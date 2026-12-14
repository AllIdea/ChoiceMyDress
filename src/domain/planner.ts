import type { Context, IsoDate, Outfit } from './types'

export interface PlanDay {
  date: IsoDate
  /** null = pas de tenue à prévoir (week-end, absence). */
  context: Context | null
}

export type PlanWarning = 'aucune_tenue' | 'repetition_forcee'

export interface PlannedDay extends PlanDay {
  outfitId: string | null
  warning?: PlanWarning
}

export interface PlanOptions {
  /** Tenue portée le dernier jour planifié avant cette semaine (ex. vendredi précédent). */
  previousOutfitId?: string | null
  /** Dernière date où chaque tenue a été portée, pour faire tourner les tenues. */
  lastWorn?: Record<string, IsoDate>
}

/** Tenues utilisables le matin : uniquement validées, du bon contexte. */
function validatedFor(outfits: readonly Outfit[], context: Context): Outfit[] {
  return outfits.filter((o) => o.status === 'validee' && o.context === context)
}

/**
 * Répartit les tenues validées sur les jours (UC7) :
 * - jamais la même tenue deux jours planifiés de suite ;
 * - le moins de répétitions possible dans la semaine ;
 * - à égalité, la tenue portée il y a le plus longtemps.
 * S'il n'existe qu'une tenue pour un contexte, elle est répétée avec un avertissement
 * plutôt que de laisser le matin sans tenue.
 *
 * Les tenues contenant une pièce archivée doivent être retirées par l'appelant.
 */
export function planWeek(
  days: readonly PlanDay[],
  outfits: readonly Outfit[],
  options: PlanOptions = {},
): PlannedDay[] {
  const weekCount = new Map<string, number>()
  const lastWorn = options.lastWorn ?? {}
  let previous = options.previousOutfitId ?? null

  return days.map((day) => {
    if (!day.context) return { ...day, outfitId: null }
    const candidates = validatedFor(outfits, day.context)
    if (candidates.length === 0) {
      previous = null
      return { ...day, outfitId: null, warning: 'aucune_tenue' }
    }
    const allowed = candidates.filter((o) => o.id !== previous)
    const pool = allowed.length > 0 ? allowed : candidates
    const chosen = [...pool].sort((a, b) => {
      const byCount = (weekCount.get(a.id) ?? 0) - (weekCount.get(b.id) ?? 0)
      if (byCount !== 0) return byCount
      const byRecency = (lastWorn[a.id] ?? '').localeCompare(lastWorn[b.id] ?? '')
      if (byRecency !== 0) return byRecency
      return a.id.localeCompare(b.id)
    })[0]
    weekCount.set(chosen.id, (weekCount.get(chosen.id) ?? 0) + 1)
    previous = chosen.id
    return {
      ...day,
      outfitId: chosen.id,
      ...(allowed.length === 0 ? { warning: 'repetition_forcee' as const } : {}),
    }
  })
}

/**
 * Changement de dernière minute (UC9) : autres tenues validées du même contexte,
 * en excluant celle prévue aujourd'hui et celle d'hier.
 * Triées de la moins récemment portée à la plus récente.
 */
export function alternativesFor(
  context: Context,
  outfits: readonly Outfit[],
  exclude: readonly (string | null | undefined)[],
  lastWorn: Record<string, IsoDate> = {},
): Outfit[] {
  const excluded = new Set(exclude.filter(Boolean))
  return validatedFor(outfits, context)
    .filter((o) => !excluded.has(o.id))
    .sort((a, b) => (lastWorn[a.id] ?? '').localeCompare(lastWorn[b.id] ?? ''))
}
