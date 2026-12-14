import { useState } from 'react'
import { BASICS } from '../domain/basics'
import type { Item, Outfit } from '../domain/types'
import type { AppActions } from '../data/useAppData'
import { friendlyError } from '../data/useAppData'
import { ItemForm } from '../wardrobe/ItemForm'
import { ItemThumb } from '../ui/ItemThumb'
import { COLOR_HEX, TYPE_LABELS, TYPE_ORDER } from '../ui/labels'

/** UC2 — Saisie de la garde-robe : basiques en un tap, pièces personnelles avec photo facultative. */
export function WardrobeStep({ items, outfits, actions, onNext }: {
  items: Item[]
  outfits: Outfit[]
  actions: AppActions
  onNext: () => void
}) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const active = items.filter((i) => !i.archived)
  const personal = active.filter((i) => !i.basicId)
  const counts = TYPE_ORDER.map((t) => active.filter((i) => i.type === t).length)
  const canContinue = counts[0] > 0 && counts[1] > 0 && counts[2] > 0

  async function toggleBasic(basicId: string) {
    const basic = BASICS.find((b) => b.id === basicId)!
    const existing = active.find((i) => i.basicId === basicId)
    setBusy(basicId)
    setError(null)
    try {
      if (existing) await actions.removeItem(existing, outfits)
      else await actions.addItem({ ...basic, basicId: basic.id, archived: false, photoPath: null })
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="stack">
      <p className="step">Étape 2 sur 3</p>
      <h1>Ta garde-robe</h1>
      <p className="muted">
        Seulement les pièces que tu portes vraiment. Coche les basiques que tu as, puis ajoute tes autres pièces.
      </p>

      {TYPE_ORDER.map((type) => (
        <div key={type} className="stack">
          <h2>{TYPE_LABELS[type]}</h2>
          <div className="chips">
            {BASICS.filter((b) => b.type === type).map((b) => {
              const selected = active.some((i) => i.basicId === b.id)
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`chip ${selected ? 'selected' : ''}`}
                  aria-pressed={selected}
                  disabled={busy === b.id}
                  onClick={() => toggleBasic(b.id)}
                >
                  <span className="dot" style={{ background: COLOR_HEX[b.color] }} />
                  {b.name}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <h2>Tes autres pièces</h2>
      {personal.length > 0 && (
        <ul className="list">
          {personal.map((i) => (
            <li key={i.id}>
              <ItemThumb item={i} size={40} />
              <span className="grow">{i.name}</span>
              <button type="button" className="link" onClick={() => actions.removeItem(i, outfits).catch((e) => setError(friendlyError(e)))}>
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}
      {showForm ? (
        <ItemForm
          onCancel={() => setShowForm(false)}
          onSave={async (item) => {
            await actions.addItem(item)
          }}
        />
      ) : (
        <button type="button" className="secondary" onClick={() => setShowForm(true)}>
          + Ajouter une pièce
        </button>
      )}

      {error && <p className="error">{error}</p>}

      <div className="sticky-footer">
        <p className="muted small">
          {counts[0]} haut(s) · {counts[1]} bas · {counts[2]} chaussures · {counts[3]} veste(s)
        </p>
        <button onClick={onNext} disabled={!canContinue}>
          {canContinue ? 'Continuer' : 'Il faut au moins un haut, un bas et des chaussures'}
        </button>
      </div>
    </section>
  )
}
