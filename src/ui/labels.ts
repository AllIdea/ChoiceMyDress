import type { Color, Context, ItemType, Level } from '../domain/types'

// Libellés et couleurs d'affichage, en un seul endroit.

export const TYPE_LABELS: Record<ItemType, string> = {
  haut: 'Haut',
  bas: 'Bas',
  chaussures: 'Chaussures',
  veste: 'Veste / sur-couche',
}

export const TYPE_ORDER: ItemType[] = ['haut', 'bas', 'chaussures', 'veste']

export const LEVEL_LABELS: Record<Level, string> = {
  decontracte: 'Décontracté',
  polyvalent: 'Polyvalent',
  soigne: 'Soigné',
}

export const CONTEXT_LABELS: Record<Context, string> = {
  soigne: 'Soigné',
  decontracte: 'Décontracté',
}

export const COLOR_HEX: Record<Color, string> = {
  noir: '#1b1b1b',
  blanc: '#ffffff',
  gris: '#9a9a9a',
  beige: '#d8c3a5',
  marine: '#1f2a44',
  denim: '#4a6a8a',
  marron: '#6b4226',
  kaki: '#6b6b3a',
  bordeaux: '#6d1a2b',
  rouge: '#c62828',
  bleu: '#5b9bd5',
  vert: '#2e7d4f',
  jaune: '#e8c547',
  orange: '#e07b39',
  rose: '#e8a0b4',
  violet: '#6a4c93',
}
