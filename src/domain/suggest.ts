import { levelFits, respectsColorRules } from './colorRules'
import type { Context, Item, Outfit } from './types'

export type OutfitDraft = Omit<Outfit, 'id'>

/** Clé d'identité d'une tenue : mêmes pièces = même tenue, quel que soit le statut. */
export function outfitKey(o: Pick<Outfit, 'topId' | 'bottomId' | 'shoesId' | 'layerId'>): string {
  return [o.topId, o.bottomId, o.shoesId, o.layerId ?? '-'].join('|')
}

function draftItems(d: OutfitDraft): string[] {
  return [d.topId, d.bottomId, d.shoesId, ...(d.layerId ? [d.layerId] : [])]
}

/**
 * Propose des tenues à essayer (UC5) :
 * - 1 haut + 1 bas + 1 paire de chaussures, avec ou sans veste ;
 * - pièces non archivées, de niveau compatible avec le contexte ;
 * - règles de couleurs simples ;
 * - jamais une tenue déjà connue (à essayer, validée ou rejetée).
 *
 * Ordre : on favorise les pièces encore jamais utilisées dans une tenue,
 * puis on diversifie (une pièce déjà proposée dans la liste fait baisser le score).
 * Résultat déterministe, pour pouvoir le tester.
 */
export function suggestOutfits(
  items: readonly Item[],
  existing: readonly Outfit[],
  context: Context,
  limit = 5,
): OutfitDraft[] {
  const usable = items.filter((i) => !i.archived && levelFits(i.level, context))
  const byType = (t: Item['type']) => usable.filter((i) => i.type === t)
  const tops = byType('haut')
  const bottoms = byType('bas')
  const shoes = byType('chaussures')
  const layers: (Item | null)[] = [null, ...byType('veste')]

  const known = new Set(existing.map(outfitKey))
  const usedInOutfits = new Set(
    existing.flatMap((o) => [o.topId, o.bottomId, o.shoesId, ...(o.layerId ? [o.layerId] : [])]),
  )

  const candidates: OutfitDraft[] = []
  for (const t of tops)
    for (const b of bottoms)
      for (const s of shoes)
        for (const l of layers) {
          const colors = [t.color, b.color, s.color, ...(l ? [l.color] : [])]
          if (!respectsColorRules(colors)) continue
          const draft: OutfitDraft = {
            topId: t.id,
            bottomId: b.id,
            shoesId: s.id,
            layerId: l?.id ?? null,
            context,
            status: 'a_essayer',
          }
          if (known.has(outfitKey(draft))) continue
          candidates.push(draft)
        }

  const picked: OutfitDraft[] = []
  const pickedItems = new Map<string, number>()
  while (picked.length < limit && candidates.length > 0) {
    let bestIndex = 0
    let bestScore = -Infinity
    candidates.forEach((c, index) => {
      const ids = draftItems(c)
      const fresh = ids.filter((id) => !usedInOutfits.has(id)).length
      const repeats = ids.reduce((sum, id) => sum + (pickedItems.get(id) ?? 0), 0)
      const score = fresh * 2 - repeats * 3
      if (score > bestScore) {
        bestScore = score
        bestIndex = index
      }
    })
    const [best] = candidates.splice(bestIndex, 1)
    picked.push(best)
    for (const id of draftItems(best)) pickedItems.set(id, (pickedItems.get(id) ?? 0) + 1)
  }
  return picked
}
