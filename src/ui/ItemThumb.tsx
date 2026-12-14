import { useEffect, useState } from 'react'
import { photoUrl } from '../data/photos'
import type { Item } from '../domain/types'
import { COLOR_HEX, TYPE_LABELS } from './labels'

/** Vignette d'une pièce : sa photo si elle existe, sinon une pastille de couleur. */
export function ItemThumb({ item, size = 56 }: { item: Item; size?: number }) {
  const url = usePhotoUrl(item.photoPath)
  return (
    <span className="thumb" style={{ width: size, height: size }} title={`${item.name} (${TYPE_LABELS[item.type]})`}>
      {url ? (
        <img src={url} alt={item.name} />
      ) : (
        <span className="swatch" style={{ background: COLOR_HEX[item.color] }} />
      )}
    </span>
  )
}

/** Adresse d'affichage d'une photo privée (null tant qu'elle n'est pas prête). */
export function usePhotoUrl(path: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    setUrl(null)
    if (path) photoUrl(path).then((u) => !cancelled && setUrl(u)).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [path])
  return url
}
