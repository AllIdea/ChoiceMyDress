import { describe, expect, it } from 'vitest'
import { outfitKey, suggestOutfits } from './suggest'
import type { Item, Outfit } from './types'

const item = (id: string, type: Item['type'], color: Item['color'], level: Item['level'], archived = false): Item => ({
  id,
  type,
  name: id,
  color,
  level,
  archived,
})

const items: Item[] = [
  item('chemise-blanche', 'haut', 'blanc', 'soigne'),
  item('chemise-rose', 'haut', 'rose', 'soigne'),
  item('tshirt', 'haut', 'noir', 'decontracte'),
  item('chino-beige', 'bas', 'beige', 'polyvalent'),
  item('pantalon-vert', 'bas', 'vert', 'soigne'),
  item('derbies', 'chaussures', 'noir', 'soigne'),
  item('mocassins', 'chaussures', 'marron', 'soigne'),
  item('blazer', 'veste', 'marine', 'soigne'),
  item('vieux-pull', 'haut', 'gris', 'soigne', true),
]

describe('suggestOutfits', () => {
  const suggestions = suggestOutfits(items, [], 'soigne', 50)

  it('compose haut + bas + chaussures, avec ou sans veste', () => {
    expect(suggestions.length).toBeGreaterThan(0)
    for (const s of suggestions) {
      expect(s.status).toBe('a_essayer')
      expect(s.context).toBe('soigne')
    }
    expect(suggestions.some((s) => s.layerId)).toBe(true)
    expect(suggestions.some((s) => !s.layerId)).toBe(true)
  })

  it('exclut les pièces archivées et celles du mauvais niveau', () => {
    const used = suggestions.flatMap((s) => [s.topId, s.bottomId, s.shoesId, s.layerId])
    expect(used).not.toContain('vieux-pull')
    expect(used).not.toContain('tshirt')
  })

  it('respecte les règles de couleurs', () => {
    // chemise rose + pantalon vert = deux couleurs vives
    expect(suggestions.some((s) => s.topId === 'chemise-rose' && s.bottomId === 'pantalon-vert')).toBe(false)
    // mocassins marron + chemise rose = deux couleurs non neutres
    expect(suggestions.some((s) => s.topId === 'chemise-rose' && s.shoesId === 'mocassins')).toBe(false)
  })

  it('ne repropose jamais une tenue déjà connue', () => {
    const known: Outfit = {
      id: 'o1',
      topId: 'chemise-blanche',
      bottomId: 'chino-beige',
      shoesId: 'derbies',
      layerId: null,
      context: 'soigne',
      status: 'rejetee',
    }
    const again = suggestOutfits(items, [known], 'soigne', 50)
    expect(again.map(outfitKey)).not.toContain(outfitKey(known))
    expect(again.length).toBe(suggestions.length - 1)
  })

  it('respecte la limite et diversifie les pièces proposées', () => {
    const top3 = suggestOutfits(items, [], 'soigne', 3)
    expect(top3).toHaveLength(3)
    expect(new Set(top3.map(outfitKey)).size).toBe(3)
    expect(new Set(top3.map((s) => s.bottomId)).size).toBeGreaterThan(1)
  })

  it('renvoie une liste vide si une catégorie manque', () => {
    expect(suggestOutfits(items.filter((i) => i.type !== 'chaussures'), [], 'soigne')).toEqual([])
  })
})
