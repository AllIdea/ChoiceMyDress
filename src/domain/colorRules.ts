import type { Color, Context, Level } from './types'

/** Couleurs neutres : elles vont avec tout (décision M1, règles simples du MVP). */
export const NEUTRAL_COLORS: ReadonlySet<Color> = new Set<Color>([
  'noir',
  'blanc',
  'gris',
  'beige',
  'marine',
  'denim',
])

export function isNeutral(color: Color): boolean {
  return NEUTRAL_COLORS.has(color)
}

/** Règle MVP : au maximum une couleur non neutre (distincte) par tenue. */
export function respectsColorRules(colors: readonly Color[]): boolean {
  const accents = new Set(colors.filter((c) => !isNeutral(c)))
  return accents.size <= 1
}

/** Une pièce « polyvalente » va avec les deux contextes. */
export function levelFits(level: Level, context: Context): boolean {
  return level === 'polyvalent' || level === context
}
