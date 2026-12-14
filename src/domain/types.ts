/** Types métier partagés. Voir docs : 04_MVP_USE_CASES.md et 05_ARCHITECTURE.md. */

export type ItemType = 'haut' | 'bas' | 'chaussures' | 'veste'

/** Niveau d'habillé d'une pièce. « polyvalent » va avec les deux contextes. */
export type Level = 'decontracte' | 'polyvalent' | 'soigne'

/** Contexte d'une journée (décision M3 : 2 niveaux). */
export type Context = 'soigne' | 'decontracte'

/** Type de semaine dans le rythme d'alternance. */
export type WeekKind = 'ecole' | 'entreprise'

export type OutfitStatus = 'a_essayer' | 'validee' | 'rejetee'

export const COLORS = [
  'noir',
  'blanc',
  'gris',
  'beige',
  'marine',
  'denim',
  'marron',
  'kaki',
  'bordeaux',
  'rouge',
  'bleu',
  'vert',
  'jaune',
  'orange',
  'rose',
  'violet',
] as const
export type Color = (typeof COLORS)[number]

export interface Item {
  id: string
  type: ItemType
  name: string
  color: Color
  level: Level
  photoPath?: string | null
  /** Renseigné si la pièce vient du catalogue de basiques. */
  basicId?: string | null
  archived: boolean
}

export interface Outfit {
  id: string
  topId: string
  bottomId: string
  shoesId: string
  layerId?: string | null
  context: Context
  status: OutfitStatus
  photoPath?: string | null
}

export interface Settings {
  /** Date (AAAA-MM-JJ) d'un jour de la première semaine d'école du cycle. */
  cycleStartDate: string
  /** Rythme répété, ex. ['ecole', 'entreprise', 'entreprise']. */
  cyclePattern: WeekKind[]
}

/** Date au format AAAA-MM-JJ. */
export type IsoDate = string
