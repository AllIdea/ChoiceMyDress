import type { Color, ItemType, Level } from './types'

/** Catalogue de basiques (décision M2) : ajout en un tap, sans photo. Volontairement court. */
export interface Basic {
  id: string
  name: string
  type: ItemType
  color: Color
  level: Level
}

export const BASICS: readonly Basic[] = [
  // Hauts
  { id: 'tshirt-blanc', name: 'T-shirt blanc', type: 'haut', color: 'blanc', level: 'decontracte' },
  { id: 'tshirt-noir', name: 'T-shirt noir', type: 'haut', color: 'noir', level: 'decontracte' },
  { id: 'tshirt-gris', name: 'T-shirt gris', type: 'haut', color: 'gris', level: 'decontracte' },
  { id: 'chemise-blanche', name: 'Chemise blanche', type: 'haut', color: 'blanc', level: 'soigne' },
  { id: 'chemise-bleu-ciel', name: 'Chemise bleu ciel', type: 'haut', color: 'bleu', level: 'soigne' },
  { id: 'polo-marine', name: 'Polo marine', type: 'haut', color: 'marine', level: 'polyvalent' },
  { id: 'pull-col-rond-gris', name: 'Pull col rond gris', type: 'haut', color: 'gris', level: 'polyvalent' },
  { id: 'pull-col-rond-marine', name: 'Pull col rond marine', type: 'haut', color: 'marine', level: 'polyvalent' },
  { id: 'sweat-gris', name: 'Sweat gris', type: 'haut', color: 'gris', level: 'decontracte' },
  // Bas
  { id: 'jean-brut', name: 'Jean brut', type: 'bas', color: 'denim', level: 'polyvalent' },
  { id: 'jean-noir', name: 'Jean noir', type: 'bas', color: 'noir', level: 'polyvalent' },
  { id: 'chino-beige', name: 'Chino beige', type: 'bas', color: 'beige', level: 'polyvalent' },
  { id: 'chino-marine', name: 'Chino marine', type: 'bas', color: 'marine', level: 'soigne' },
  { id: 'pantalon-costume-gris', name: 'Pantalon de costume gris', type: 'bas', color: 'gris', level: 'soigne' },
  { id: 'jogging-noir', name: 'Jogging noir', type: 'bas', color: 'noir', level: 'decontracte' },
  // Chaussures
  { id: 'sneakers-blanches', name: 'Sneakers blanches', type: 'chaussures', color: 'blanc', level: 'polyvalent' },
  { id: 'sneakers-noires', name: 'Sneakers noires', type: 'chaussures', color: 'noir', level: 'decontracte' },
  { id: 'derbies-noires', name: 'Derbies noires', type: 'chaussures', color: 'noir', level: 'soigne' },
  { id: 'mocassins-marron', name: 'Mocassins marron', type: 'chaussures', color: 'marron', level: 'soigne' },
  { id: 'boots-marron', name: 'Boots marron', type: 'chaussures', color: 'marron', level: 'polyvalent' },
  // Vestes / sur-couches
  { id: 'blazer-marine', name: 'Blazer marine', type: 'veste', color: 'marine', level: 'soigne' },
  { id: 'surchemise-beige', name: 'Surchemise beige', type: 'veste', color: 'beige', level: 'polyvalent' },
  { id: 'veste-jean', name: 'Veste en jean', type: 'veste', color: 'denim', level: 'decontracte' },
  { id: 'manteau-noir', name: 'Manteau noir', type: 'veste', color: 'noir', level: 'soigne' },
]
