import { useState } from 'react'
import type { AppActions } from '../data/useAppData'
import type { Item, Outfit } from '../domain/types'
import { OutfitComposer } from '../wardrobe/OutfitComposer'
import { OutfitCard } from '../wardrobe/OutfitCard'

/** UC4 — Enregistrer ses tenues sûres existantes, pour que l'app ait de quoi proposer dès le premier jour. */
export function SafeOutfitsStep({ items, outfits, actions, onDone, onBack }: {
  items: Item[]
  outfits: Outfit[]
  actions: AppActions
  onDone: () => void
  onBack: () => void
}) {
  const validated = outfits.filter((o) => o.status === 'validee')
  const [composing, setComposing] = useState(validated.length === 0)

  return (
    <section className="stack">
      <p className="step">Étape 3 sur 3</p>
      <h1>Tes tenues sûres</h1>
      <p className="muted">
        Les tenues que tu as déjà portées et qui te vont bien. Ce sont les seules que l'app te proposera le matin.
      </p>

      {validated.map((o) => (
        <OutfitCard key={o.id} outfit={o} items={items} />
      ))}

      {composing ? (
        <OutfitComposer
          items={items}
          status="validee"
          onCancel={validated.length > 0 ? () => setComposing(false) : undefined}
          onSave={async (draft) => {
            await actions.addOutfit(draft)
            setComposing(false)
          }}
        />
      ) : (
        <button type="button" className="secondary" onClick={() => setComposing(true)}>
          + Ajouter une tenue sûre
        </button>
      )}

      <div className="sticky-footer">
        <p className="muted small">
          {validated.length} tenue(s) sûre(s) — objectif : 7 pour ne pas te lasser sur 2 semaines.
        </p>
        <div className="row">
          <button type="button" className="secondary" onClick={onBack}>Retour</button>
          <button onClick={onDone} disabled={validated.length === 0}>Terminer</button>
        </div>
      </div>
    </section>
  )
}
