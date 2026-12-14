import { describe, expect, it } from 'vitest'
import { levelFits, respectsColorRules } from './colorRules'

describe('respectsColorRules', () => {
  it('accepte une tenue entièrement neutre', () => {
    expect(respectsColorRules(['blanc', 'denim', 'noir', 'marine'])).toBe(true)
  })

  it('accepte une seule couleur non neutre, même répétée', () => {
    expect(respectsColorRules(['bordeaux', 'gris', 'blanc'])).toBe(true)
    expect(respectsColorRules(['vert', 'vert', 'beige'])).toBe(true)
  })

  it('refuse deux couleurs non neutres différentes', () => {
    expect(respectsColorRules(['rouge', 'vert', 'noir'])).toBe(false)
  })
})

describe('levelFits', () => {
  it('polyvalent va avec les deux contextes', () => {
    expect(levelFits('polyvalent', 'soigne')).toBe(true)
    expect(levelFits('polyvalent', 'decontracte')).toBe(true)
  })

  it('soigné et décontracté ne se mélangent pas', () => {
    expect(levelFits('soigne', 'decontracte')).toBe(false)
    expect(levelFits('decontracte', 'soigne')).toBe(false)
  })
})
