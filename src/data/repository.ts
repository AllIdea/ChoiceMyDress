import { supabase } from '../lib/supabase'
import type { IsoDate, Item, Outfit, Settings } from '../domain/types'
import {
  dayPlanFromRow,
  dayPlanToRow,
  itemFromRow,
  itemToRow,
  outfitFromRow,
  outfitToRow,
  settingsFromRow,
  settingsToRow,
  type DayPlan,
} from './mappers'

// Seul module qui parle à la base. La sécurité par ligne (RLS) limite chaque requête
// aux données de l'utilisateur connecté ; user_id est rempli par la base (auth.uid()).

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  return result.data
}

/** Pour les requêtes qui doivent renvoyer une ligne (insert … single). */
function one<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
  const data = check(result)
  if (data === null || data === undefined) throw new Error('Aucune donnée renvoyée')
  return data
}

/** Pour les listes : une absence de résultat devient une liste vide. */
function many<T>(result: { data: T[] | null; error: { message: string } | null }): T[] {
  return check(result) ?? []
}

// Paramètres
export async function getSettings(): Promise<Settings | null> {
  const row = check(await supabase.from('settings').select('cycle_start_date, cycle_pattern').maybeSingle())
  return row ? settingsFromRow(row) : null
}

export async function saveSettings(settings: Settings): Promise<void> {
  check(await supabase.from('settings').upsert({ ...settingsToRow(settings), updated_at: new Date().toISOString() }))
}

// Pièces
const ITEM_COLUMNS = 'id, type, name, color, level, photo_path, basic_id, archived'

export async function listItems(): Promise<Item[]> {
  const rows = many(await supabase.from('items').select(ITEM_COLUMNS).order('created_at'))
  return rows.map(itemFromRow)
}

export async function addItem(item: Omit<Item, 'id'>): Promise<Item> {
  const row = one(await supabase.from('items').insert(itemToRow(item)).select(ITEM_COLUMNS).single())
  return itemFromRow(row)
}

export async function updateItem(item: Item): Promise<void> {
  const { id, ...rest } = item
  check(await supabase.from('items').update(itemToRow(rest)).eq('id', id))
}

/** Suppression réelle : seulement pour une pièce jamais utilisée dans une tenue (sinon, archiver). */
export async function deleteItem(id: string): Promise<void> {
  check(await supabase.from('items').delete().eq('id', id))
}

// Tenues
const OUTFIT_COLUMNS = 'id, top_id, bottom_id, shoes_id, layer_id, context, status, photo_path'

export async function listOutfits(): Promise<Outfit[]> {
  const rows = many(await supabase.from('outfits').select(OUTFIT_COLUMNS).order('created_at'))
  return rows.map(outfitFromRow)
}

export async function addOutfit(outfit: Omit<Outfit, 'id'>): Promise<Outfit> {
  const row = one(await supabase.from('outfits').insert(outfitToRow(outfit)).select(OUTFIT_COLUMNS).single())
  return outfitFromRow(row)
}

export async function updateOutfit(outfit: Outfit): Promise<void> {
  const { id, ...rest } = outfit
  check(await supabase.from('outfits').update(outfitToRow(rest)).eq('id', id))
}

// Planning
export async function listDayPlans(from: IsoDate, to: IsoDate): Promise<DayPlan[]> {
  const rows = many(
    await supabase
      .from('day_plans')
      .select('date, context, outfit_id, changed')
      .gte('date', from)
      .lte('date', to)
      .order('date'),
  )
  return rows.map(dayPlanFromRow)
}

export async function saveDayPlans(plans: DayPlan[]): Promise<void> {
  if (plans.length === 0) return
  check(await supabase.from('day_plans').upsert(plans.map(dayPlanToRow), { onConflict: 'user_id,date' }))
}
