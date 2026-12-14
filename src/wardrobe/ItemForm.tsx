import { useState, type FormEvent } from 'react'
import { uploadPhoto } from '../data/photos'
import { friendlyError } from '../data/useAppData'
import { COLORS, type Color, type Item, type ItemType, type Level } from '../domain/types'
import { PhotoInput } from '../ui/PhotoInput'
import { COLOR_HEX, LEVEL_LABELS, TYPE_LABELS, TYPE_ORDER } from '../ui/labels'

/** Ajout d'une pièce personnelle : nom, type, couleur, niveau, photo facultative (objectif < 30 s). */
export function ItemForm({ onSave, onCancel }: {
  onSave: (item: Omit<Item, 'id'>) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState('')
  const [type, setType] = useState<ItemType>('haut')
  const [color, setColor] = useState<Color | null>(null)
  const [level, setLevel] = useState<Level>('polyvalent')
  const [photo, setPhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!color) return setError('Choisis une couleur.')
    setSaving(true)
    setError(null)
    try {
      const photoPath = photo ? await uploadPhoto(photo) : null
      await onSave({ name: name.trim(), type, color, level, photoPath, basicId: null, archived: false })
      // Formulaire remis à zéro pour enchaîner les saisies.
      setName('')
      setColor(null)
      setPhoto(null)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <label className="field">
        Nom
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Chemise en lin" required />
      </label>

      <div className="field">
        Type
        <div className="segmented">
          {TYPE_ORDER.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
              {TYPE_LABELS[t].split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        Couleur principale
        <div className="colors">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="color"
              aria-pressed={color === c}
              aria-label={c}
              title={c}
              style={{ background: COLOR_HEX[c] }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        {color && <span className="muted small">{color}</span>}
      </div>

      <div className="field">
        Niveau
        <div className="segmented">
          {(Object.keys(LEVEL_LABELS) as Level[]).map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)}>
              {LEVEL_LABELS[l]}
            </button>
          ))}
        </div>
      </div>

      <PhotoInput file={photo} onChange={setPhoto} label="Photo (facultatif)" />

      {error && <p className="error">{error}</p>}
      <div className="row">
        <button type="button" className="secondary" onClick={onCancel}>Fermer</button>
        <button type="submit" disabled={saving}>{saving ? 'Ajout…' : 'Ajouter'}</button>
      </div>
    </form>
  )
}
