import { daysBetween, mondayOf, weekdayIndex } from './dates'
import type { Context, IsoDate, Settings, WeekKind } from './types'

/** Type de semaine (école ou entreprise) d'après le rythme d'alternance. UC1. */
export function weekKindFor(date: IsoDate, settings: Settings): WeekKind {
  const { cyclePattern } = settings
  if (cyclePattern.length === 0) throw new Error('Le rythme d’alternance est vide.')
  const weeks = Math.floor(daysBetween(mondayOf(settings.cycleStartDate), mondayOf(date)) / 7)
  const n = cyclePattern.length
  return cyclePattern[((weeks % n) + n) % n]
}

/**
 * Contexte par défaut d'un jour, sans exception :
 * - week-end → null (rien n'est planifié)
 * - entreprise lundi–jeudi → soigné
 * - entreprise vendredi → décontracté
 * - école → décontracté
 */
export function defaultContextFor(date: IsoDate, settings: Settings): Context | null {
  const weekday = weekdayIndex(date)
  if (weekday >= 5) return null
  if (weekKindFor(date, settings) === 'ecole') return 'decontracte'
  return weekday === 4 ? 'decontracte' : 'soigne'
}

/** Exceptions saisies à la main (UC7) : date → contexte, ou null pour « pas de tenue ». */
export type ContextOverrides = Record<IsoDate, Context | null>

export function contextFor(
  date: IsoDate,
  settings: Settings,
  overrides: ContextOverrides = {},
): Context | null {
  return date in overrides ? overrides[date] : defaultContextFor(date, settings)
}
