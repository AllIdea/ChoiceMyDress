import { useCallback, useEffect, useState } from 'react'
import type { Item, Outfit, Settings } from '../domain/types'
import * as repo from './repository'

export interface AppData {
  settings: Settings | null
  items: Item[]
  outfits: Outfit[]
}

/**
 * Charge les données de l'utilisateur et expose les modifications.
 * L'état local est mis à jour après chaque écriture réussie : pas de rechargement complet.
 */
export function useAppData() {
  const [data, setData] = useState<AppData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setError(null)
      const [settings, items, outfits] = await Promise.all([repo.getSettings(), repo.listItems(), repo.listOutfits()])
      setData({ settings, items, outfits })
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const update = (fn: (d: AppData) => AppData) => setData((d) => (d ? fn(d) : d))

  const actions = {
    reload: load,

    async saveSettings(settings: Settings) {
      await repo.saveSettings(settings)
      update((d) => ({ ...d, settings }))
    },

    async addItem(item: Omit<Item, 'id'>) {
      const created = await repo.addItem(item)
      update((d) => ({ ...d, items: [...d.items, created] }))
      return created
    },

    async updateItem(item: Item) {
      await repo.updateItem(item)
      update((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? item : i)) }))
    },

    /** Retire une pièce : supprimée si aucune tenue ne l'utilise, sinon archivée (UC3). */
    async removeItem(item: Item, outfits: Outfit[]) {
      const used = outfits.some((o) => [o.topId, o.bottomId, o.shoesId, o.layerId].includes(item.id))
      if (used) {
        await actions.updateItem({ ...item, archived: true })
      } else {
        await repo.deleteItem(item.id)
        update((d) => ({ ...d, items: d.items.filter((i) => i.id !== item.id) }))
      }
    },

    async addOutfit(outfit: Omit<Outfit, 'id'>) {
      const created = await repo.addOutfit(outfit)
      update((d) => ({ ...d, outfits: [...d.outfits, created] }))
      return created
    },

    async updateOutfit(outfit: Outfit) {
      await repo.updateOutfit(outfit)
      update((d) => ({ ...d, outfits: d.outfits.map((o) => (o.id === outfit.id ? outfit : o)) }))
    },
  }

  return { data, error, actions }
}

export type AppActions = ReturnType<typeof useAppData>['actions']

/** Message compréhensible pour les erreurs courantes de la base. */
export function friendlyError(e: unknown): string {
  const message = (e as Error).message ?? String(e)
  if (message.includes('outfits_unique_combo')) return 'Cette tenue existe déjà.'
  if (message.toLowerCase().includes('failed to fetch')) return 'Pas de connexion. Réessaie dans un instant.'
  return message
}
