import { describe, expect, it, vi } from 'vitest'
import { fitWithin } from './photos'
import { dayPlanFromRow, dayPlanToRow, itemFromRow, itemToRow, outfitFromRow, outfitToRow } from './mappers'
import type { Item, Outfit } from '../domain/types'

describe('mappers', () => {
  it('pièce : aller-retour sans perte', () => {
    const item: Item = { id: 'i1', type: 'haut', name: 'Chemise', color: 'blanc', level: 'soigne', photoPath: null, basicId: 'chemise-blanche', archived: false }
    const { id, ...rest } = item
    expect(itemFromRow({ id, ...itemToRow(rest) })).toEqual(item)
  })

  it('tenue : aller-retour sans perte, veste absente = null', () => {
    const outfit: Outfit = { id: 'o1', topId: 't', bottomId: 'b', shoesId: 's', layerId: null, context: 'soigne', status: 'validee', photoPath: null }
    const { id, ...rest } = outfit
    expect(outfitFromRow({ id, ...outfitToRow(rest) })).toEqual(outfit)
  })

  it('planning : aller-retour sans perte', () => {
    const plan = { date: '2027-01-11', context: null, outfitId: null, changed: false }
    expect(dayPlanFromRow(dayPlanToRow(plan))).toEqual(plan)
  })
})

vi.mock('../lib/supabase', () => ({ supabase: {} }))

describe('fitWithin', () => {
  it('réduit en gardant les proportions', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1080, height: 810 })
    expect(fitWithin(3000, 4000)).toEqual({ width: 810, height: 1080 })
  })
  it("n'agrandit jamais une petite image", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
  })
})
