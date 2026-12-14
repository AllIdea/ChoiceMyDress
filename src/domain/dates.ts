import type { IsoDate } from './types'

// Toutes les dates sont manipulées en UTC pour éviter les décalages de fuseau
// et de changement d'heure : seule la date (AAAA-MM-JJ) compte.

const DAY_MS = 24 * 60 * 60 * 1000

export function parseIsoDate(date: IsoDate): Date {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function toIsoDate(date: Date): IsoDate {
  return date.toISOString().slice(0, 10)
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(new Date(parseIsoDate(date).getTime() + days * DAY_MS))
}

/** 0 = lundi … 6 = dimanche. */
export function weekdayIndex(date: IsoDate): number {
  return (parseIsoDate(date).getUTCDay() + 6) % 7
}

export function mondayOf(date: IsoDate): IsoDate {
  return addDays(date, -weekdayIndex(date))
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((parseIsoDate(to).getTime() - parseIsoDate(from).getTime()) / DAY_MS)
}

/** Lundi → vendredi de la semaine qui contient `date`. */
export function workWeek(date: IsoDate): IsoDate[] {
  const monday = mondayOf(date)
  return [0, 1, 2, 3, 4].map((i) => addDays(monday, i))
}

/** Date locale du jour (fuseau de l'appareil), au format AAAA-MM-JJ. */
export function todayLocal(now: Date = new Date()): IsoDate {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
