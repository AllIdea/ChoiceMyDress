import { useState } from 'react'
import { todayLocal } from '../domain/dates'
import { buildPattern, cycleStartFor } from '../domain/schedule'
import type { Settings } from '../domain/types'

/** UC1 — Configurer son rythme d'alternance, une seule fois. */
export function RhythmStep({ initial, onSave }: { initial: Settings | null; onSave: (s: Settings) => Promise<void> }) {
  const [ecoleWeeks, setEcoleWeeks] = useState(initial?.cyclePattern.filter((w) => w === 'ecole').length ?? 1)
  const [entrepriseWeeks, setEntrepriseWeeks] = useState(
    initial?.cyclePattern.filter((w) => w === 'entreprise').length ?? 2,
  )
  const [current, setCurrent] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pattern = buildPattern(ecoleWeeks, entrepriseWeeks)
  const weekLabels = pattern.map((kind, i) => {
    const n = pattern.slice(0, i + 1).filter((k) => k === kind).length
    const total = pattern.filter((k) => k === kind).length
    const name = kind === 'ecole' ? 'École' : 'Entreprise'
    return total > 1 ? `${name} — semaine ${n}/${total}` : name
  })
  const safeCurrent = Math.min(current, pattern.length - 1)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      await onSave({ cyclePattern: pattern, cycleStartDate: cycleStartFor(todayLocal(), safeCurrent) })
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <section className="stack">
      <p className="step">Étape 1 sur 3</p>
      <h1>Ton rythme d'alternance</h1>
      <p className="muted">Il sert à savoir quels jours demandent une tenue soignée.</p>

      <div className="row bottom">
        <label className="field">
          Semaines d'école
          <select value={ecoleWeeks} onChange={(e) => setEcoleWeeks(Number(e.target.value))}>
            {[0, 1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="field">
          Semaines en entreprise
          <select value={entrepriseWeeks} onChange={(e) => setEntrepriseWeeks(Number(e.target.value))}>
            {[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      </div>

      <fieldset className="stack">
        <legend>Cette semaine, tu es…</legend>
        {weekLabels.map((label, i) => (
          <label key={i} className="choice">
            <input type="radio" name="current" checked={safeCurrent === i} onChange={() => setCurrent(i)} />
            {label}
          </label>
        ))}
      </fieldset>

      <p className="muted small">En entreprise : soigné du lundi au jeudi, décontracté le vendredi. À l'école : décontracté.</p>

      <button onClick={save} disabled={saving}>{saving ? 'Enregistrement…' : 'Continuer'}</button>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
