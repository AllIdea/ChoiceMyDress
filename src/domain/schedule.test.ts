import { describe, expect, it } from 'vitest'
import { buildPattern, contextFor, cycleStartFor, defaultContextFor, weekKindFor } from './schedule'
import type { Settings } from './types'

// Lundi 2027-01-04 = début d'une semaine d'école. Rythme : 1 école, 2 entreprise.
const settings: Settings = {
  cycleStartDate: '2027-01-06', // un mercredi de cette semaine : doit être ramené au lundi
  cyclePattern: ['ecole', 'entreprise', 'entreprise'],
}

describe('weekKindFor', () => {
  it('suit le rythme 1 semaine école / 2 semaines entreprise', () => {
    expect(weekKindFor('2027-01-04', settings)).toBe('ecole')
    expect(weekKindFor('2027-01-11', settings)).toBe('entreprise')
    expect(weekKindFor('2027-01-18', settings)).toBe('entreprise')
    expect(weekKindFor('2027-01-25', settings)).toBe('ecole')
  })

  it('fonctionne aussi pour des dates avant le début du cycle', () => {
    expect(weekKindFor('2026-12-28', settings)).toBe('entreprise')
    expect(weekKindFor('2026-12-14', settings)).toBe('ecole')
  })

  it('refuse un rythme vide', () => {
    expect(() => weekKindFor('2027-01-04', { ...settings, cyclePattern: [] })).toThrow()
  })
})

describe('defaultContextFor', () => {
  it('entreprise : soigné du lundi au jeudi, décontracté le vendredi', () => {
    expect(defaultContextFor('2027-01-11', settings)).toBe('soigne')
    expect(defaultContextFor('2027-01-14', settings)).toBe('soigne')
    expect(defaultContextFor('2027-01-15', settings)).toBe('decontracte')
  })

  it('école : décontracté', () => {
    expect(defaultContextFor('2027-01-04', settings)).toBe('decontracte')
  })

  it('week-end : rien de planifié', () => {
    expect(defaultContextFor('2027-01-16', settings)).toBeNull()
    expect(defaultContextFor('2027-01-17', settings)).toBeNull()
  })
})

describe('contextFor', () => {
  it('applique une exception manuelle', () => {
    expect(contextFor('2027-01-11', settings, { '2027-01-11': 'decontracte' })).toBe('decontracte')
    expect(contextFor('2027-01-12', settings, { '2027-01-12': null })).toBeNull()
    expect(contextFor('2027-01-13', settings, { '2027-01-11': null })).toBe('soigne')
  })
})

describe('buildPattern / cycleStartFor', () => {
  it('construit le rythme 1 école / 2 entreprise', () => {
    expect(buildPattern(1, 2)).toEqual(['ecole', 'entreprise', 'entreprise'])
  })

  it('refuse un rythme vide', () => {
    expect(() => buildPattern(0, 0)).toThrow()
  })

  it("retrouve la semaine courante : 2e semaine d'entreprise", () => {
    const pattern = buildPattern(1, 2)
    const start = cycleStartFor('2027-01-20', 2) // mercredi, 3e semaine du motif
    const s = { cycleStartDate: start, cyclePattern: pattern }
    expect(weekKindFor('2027-01-20', s)).toBe('entreprise')
    expect(weekKindFor('2027-01-25', s)).toBe('ecole')
  })
})
