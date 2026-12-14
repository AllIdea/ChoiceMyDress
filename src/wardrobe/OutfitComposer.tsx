import { useState } from 'react'
import { uploadPhoto } from '../data/photos'
import { friendlyError } from '../data/useAppData'
import { levelFits } from '../domain/colorRules'
import type { Context, Item, ItemType, Outfit, OutfitStatus } from '../domain/types'
import { ItemThumb } from '../ui/ItemThumb'
import { PhotoInput } from '../ui/PhotoInput'
import { CONTEXT_LABELS, TYPE_LABELS } from '../ui/labels'

type Slot = 'top' | 'bottom' | 'shoes' | 'layer'
const SLOTS: { slot: Slot; type: ItemType; optional?: boolean }[] = [
  { slot: 'top', type: 'haut' },
  { slot: 'bottom', type: 'bas' },
  { slot: 'shoes', type: 'chaussures' },
  { slot: 'layer', type: 'veste', optional: true },
]

/** Composer une tenue à partir de ses pièces (tenues sûres, UC4). */
export function OutfitComposer({ items, status, onSave, onCancel }: {
  items: Item[]
  status: OutfitStatus
  onSave: (draft: Omit<Outfit, 'id'>) => Promise<void>
  onCancel?: () => void
}) {
  const [context, setContext] = useState<Context>('soigne')
  const [picked, setPicked] = useState<Partial<Record<Slot, string>>>({})
  const [photo, setPhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const active = items.filter((i) => !i.archived)
  const complete = Boolean(picked.top && picked.bottom && picked.shoes)

  async function save() {
    if (!complete) return
    setSaving(true)
    setError(null)
    try {
      const photoPath = photo ? await uploadPhoto(photo) : null
      await onSave({
        topId: picked.top!,
        bottomId: picked.bottom!,
        shoesId: picked.shoes!,
        layerId: picked.layer ?? null,
        context,
        status,
        photoPath,
      })
    } catch (e) {
      setError(friendlyError(e))
      setSaving(false)
    }
  }

  return (
    <div className="card stack">
      <div className="field">
        Pour quel contexte ?
        <div className="segmented">
          {(Object.keys(CONTEXT_LABELS) as Context[]).map((c) => (
            <button key={c} type="button" aria-pressed={context === c} onClick={() => setContext(c)}>
              {CONTEXT_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      {SLOTS.map(({ slot, type, optional }) => {
        // Pièces adaptées au contexte d'abord, les autres restent choisissables.
        const options = active
          .filter((i) => i.type === type)
          .sort((a, b) => Number(levelFits(b.level, context)) - Number(levelFits(a.level, context)))
        return (
          <div key={slot} className="field">
            {TYPE_LABELS[type]}
            {optional ? ' (facultatif)' : ''}
            {options.length === 0 ? (
              <span className="muted small">Aucune pièce de ce type.</span>
            ) : (
              <div className="picker">
                {options.map((i) => {
                  const selected = picked[slot] === i.id
                  return (
                    <button
                      key={i.id}
                      type="button"
                      className={`pick ${selected ? 'selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => setPicked((p) => ({ ...p, [slot]: selected && optional ? undefined : i.id }))}
                    >
                      <ItemThumb item={i} size={48} />
                      <span>{i.name}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}

      <PhotoInput file={photo} onChange={setPhoto} label="Photo de la tenue portée (facultatif)" />

      {error && <p className="error">{error}</p>}
      <div className="row">
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Annuler</button>}
        <button type="button" onClick={save} disabled={!complete || saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer la tenue'}
        </button>
      </div>
    </div>
  )
}
