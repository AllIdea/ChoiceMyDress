import { describe, expect, it, vi } from 'vitest'
vi.mock('../lib/supabase', () => ({ supabase: {} }))
import { initialStep, needsOnboarding } from './Onboarding'
import type { AppData } from '../data/useAppData'
import type { Item, Outfit } from '../domain/types'

const settings = { cycleStartDate: '2027-01-04', cyclePattern: ['ecole', 'entreprise', 'entreprise'] as const }
const item = (id: string, type: Item['type']): Item => ({ id, type, name: id, color: 'noir', level: 'soigne', archived: false })
const basics = [item('t', 'haut'), item('b', 'bas'), item('s', 'chaussures')]
const validated: Outfit = { id: 'o', topId: 't', bottomId: 'b', shoesId: 's', context: 'soigne', status: 'validee' }

const data = (d: Partial<AppData>): AppData => ({ settings: null, items: [], outfits: [], ...d })

describe('premier lancement', () => {
  it('commence par le rythme', () => {
    expect(initialStep(data({}))).toBe('rhythm')
  })
  it('reprend à la garde-robe tant qu’il manque haut, bas ou chaussures', () => {
    expect(initialStep(data({ settings: { ...settings, cyclePattern: [...settings.cyclePattern] }, items: basics.slice(0, 2) }))).toBe('wardrobe')
  })
  it('reprend aux tenues sûres quand la garde-robe est prête', () => {
    expect(initialStep(data({ settings: { ...settings, cyclePattern: [...settings.cyclePattern] }, items: basics }))).toBe('outfits')
  })
  it('est terminé dès qu’une tenue est validée', () => {
    const s = { ...settings, cyclePattern: [...settings.cyclePattern] }
    expect(needsOnboarding(data({ settings: s, items: basics }))).toBe(true)
    expect(needsOnboarding(data({ settings: s, items: basics, outfits: [validated] }))).toBe(false)
    expect(needsOnboarding(data({ settings: s, items: basics, outfits: [{ ...validated, status: 'a_essayer' }] }))).toBe(true)
  })
})
