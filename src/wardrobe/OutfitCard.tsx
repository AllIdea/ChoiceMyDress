import type { Item, Outfit } from '../domain/types'
import { ItemThumb, usePhotoUrl } from '../ui/ItemThumb'
import { CONTEXT_LABELS } from '../ui/labels'

/** Affichage d'une tenue : photo portée si elle existe, sinon ses pièces. */
export function OutfitCard({ outfit, items }: { outfit: Outfit; items: Item[] }) {
  const photo = usePhotoUrl(outfit.photoPath)
  const pieces = [outfit.topId, outfit.bottomId, outfit.shoesId, outfit.layerId]
    .map((id) => items.find((i) => i.id === id))
    .filter((i): i is Item => Boolean(i))

  return (
    <article className="card outfit">
      {photo && <img className="outfit-photo" src={photo} alt="Tenue portée" />}
      <div className="row wrap">
        {pieces.map((i) => (
          <span key={i.id} className="piece">
            <ItemThumb item={i} size={40} />
            <span className="small">{i.name}</span>
          </span>
        ))}
      </div>
      <span className="badge">{CONTEXT_LABELS[outfit.context]}</span>
    </article>
  )
}
