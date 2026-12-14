import { addDays, daysBetween, mondayOf, weekdayIndex } from './dates'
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

/** Rythme d'alternance : `ecoleWeeks` semaines d'école puis `entrepriseWeeks` semaines en entreprise. */
export function buildPattern(ecoleWeeks: number, entrepriseWeeks: number): WeekKind[] {
  if (ecoleWeeks < 0 || entrepriseWeeks < 0 || ecoleWeeks + entrepriseWeeks === 0) {
    throw new Error('Rythme invalide')
  }
  return [...Array(ecoleWeeks).fill('ecole'), ...Array(entrepriseWeeks).fill('entreprise')]
}

/**
 * Date de début du cycle à partir de la question posée au premier lancement :
 * « Cette semaine correspond à quelle semaine du rythme ? » (index dans le motif).
 */
export function cycleStartFor(today: IsoDate, indexThisWeek: number): IsoDate {
  return addDays(mondayOf(today), -7 * indexThisWeek)
}
