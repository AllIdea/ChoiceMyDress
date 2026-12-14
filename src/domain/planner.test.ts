import { describe, expect, it } from 'vitest'
import { alternativesFor, planWeek, type PlanDay } from './planner'
import type { Outfit } from './types'

const outfit = (id: string, context: Outfit['context'], status: Outfit['status'] = 'validee'): Outfit => ({
  id,
  topId: `${id}-t`,
  bottomId: `${id}-b`,
  shoesId: `${id}-s`,
  context,
  status,
})

const week: PlanDay[] = [
  { date: '2027-01-11', context: 'soigne' },
  { date: '2027-01-12', context: 'soigne' },
  { date: '2027-01-13', context: 'soigne' },
  { date: '2027-01-14', context: 'soigne' },
  { date: '2027-01-15', context: 'decontracte' },
]

describe('planWeek', () => {
  it('ne propose que des tenues validées du bon contexte', () => {
    const outfits = [
      outfit('s1', 'soigne'),
      outfit('s2', 'soigne'),
      outfit('s3', 'soigne', 'a_essayer'),
      outfit('s4', 'soigne', 'rejetee'),
      outfit('d1', 'decontracte'),
    ]
    const plan = planWeek(week, outfits)
    expect(plan.slice(0, 4).every((d) => d.outfitId === 's1' || d.outfitId === 's2')).toBe(true)
    expect(plan[4].outfitId).toBe('d1')
  })

  it('jamais la même tenue deux jours de suite', () => {
    const plan = planWeek(week, [outfit('s1', 'soigne'), outfit('s2', 'soigne'), outfit('d1', 'decontracte')])
    for (let i = 1; i < 4; i++) expect(plan[i].outfitId).not.toBe(plan[i - 1].outfitId)
    expect(plan.some((d) => d.warning)).toBe(false)
  })

  it('évite les répétitions quand il y a assez de tenues', () => {
    const outfits = ['a', 'b', 'c', 'd', 'e'].map((id) => outfit(id, 'soigne'))
    const ids = planWeek(week.slice(0, 4), outfits).map((d) => d.outfitId)
    expect(new Set(ids).size).toBe(4)
  })

  it('tient compte de la tenue portée juste avant la semaine', () => {
    const plan = planWeek(week.slice(0, 1), [outfit('a', 'soigne'), outfit('b', 'soigne')], {
      previousOutfitId: 'a',
    })
    expect(plan[0].outfitId).toBe('b')
  })

  it('fait tourner : privilégie la tenue portée il y a le plus longtemps', () => {
    const plan = planWeek(week.slice(0, 1), [outfit('a', 'soigne'), outfit('b', 'soigne')], {
      lastWorn: { a: '2027-01-08', b: '2026-12-20' },
    })
    expect(plan[0].outfitId).toBe('b')
  })

  it('avertit au lieu de laisser vide ou de mentir', () => {
    const plan = planWeek(week.slice(0, 2), [outfit('seule', 'soigne')])
    expect(plan[0]).toMatchObject({ outfitId: 'seule' })
    expect(plan[0].warning).toBeUndefined()
    expect(plan[1]).toMatchObject({ outfitId: 'seule', warning: 'repetition_forcee' })

    const empty = planWeek(week.slice(4), [outfit('seule', 'soigne')])
    expect(empty[0]).toMatchObject({ outfitId: null, warning: 'aucune_tenue' })
  })

  it('ne planifie rien les jours sans contexte', () => {
    const plan = planWeek([{ date: '2027-01-16', context: null }], [outfit('a', 'soigne')])
    expect(plan[0]).toEqual({ date: '2027-01-16', context: null, outfitId: null })
  })
})

describe('alternativesFor', () => {
  it('exclut la tenue du jour et celle de la veille, et ne propose que du validé', () => {
    const outfits = [
      outfit('a', 'soigne'),
      outfit('b', 'soigne'),
      outfit('c', 'soigne'),
      outfit('d', 'soigne', 'a_essayer'),
      outfit('e', 'decontracte'),
    ]
    const alts = alternativesFor('soigne', outfits, ['a', 'b'], { c: '2027-01-01' })
    expect(alts.map((o) => o.id)).toEqual(['c'])
  })

  it('trie de la moins récemment portée à la plus récente', () => {
    const outfits = [outfit('a', 'soigne'), outfit('b', 'soigne'), outfit('c', 'soigne')]
    const alts = alternativesFor('soigne', outfits, [], { a: '2027-01-10', b: '2027-01-01' })
    expect(alts.map((o) => o.id)).toEqual(['c', 'b', 'a'])
  })
})
