import type { Color, Context, IsoDate, Item, Outfit, OutfitStatus, Settings, WeekKind } from '../domain/types'

// Conversion entre les lignes de la base (snake_case) et les types métier (camelCase).
// Séparé de l'accès réseau pour pouvoir le tester sans Supabase.

export interface SettingsRow {
  cycle_start_date: string
  cycle_pattern: string[]
}

export interface ItemRow {
  id: string
  type: string
  name: string
  color: string
  level: string
  photo_path: string | null
  basic_id: string | null
  archived: boolean
}

export interface OutfitRow {
  id: string
  top_id: string
  bottom_id: string
  shoes_id: string
  layer_id: string | null
  context: string
  status: string
  photo_path: string | null
}

export interface DayPlanRow {
  date: string
  context: string | null
  outfit_id: string | null
  changed: boolean
}

export interface DayPlan {
  date: IsoDate
  context: Context | null
  outfitId: string | null
  changed: boolean
}

export const settingsFromRow = (r: SettingsRow): Settings => ({
  cycleStartDate: r.cycle_start_date,
  cyclePattern: r.cycle_pattern as WeekKind[],
})

export const settingsToRow = (s: Settings): SettingsRow => ({
  cycle_start_date: s.cycleStartDate,
  cycle_pattern: s.cyclePattern,
})

export const itemFromRow = (r: ItemRow): Item => ({
  id: r.id,
  type: r.type as Item['type'],
  name: r.name,
  color: r.color as Color,
  level: r.level as Item['level'],
  photoPath: r.photo_path,
  basicId: r.basic_id,
  archived: r.archived,
})

export const itemToRow = (i: Omit<Item, 'id'>): Omit<ItemRow, 'id'> => ({
  type: i.type,
  name: i.name,
  color: i.color,
  level: i.level,
  photo_path: i.photoPath ?? null,
  basic_id: i.basicId ?? null,
  archived: i.archived,
})

export const outfitFromRow = (r: OutfitRow): Outfit => ({
  id: r.id,
  topId: r.top_id,
  bottomId: r.bottom_id,
  shoesId: r.shoes_id,
  layerId: r.layer_id,
  context: r.context as Context,
  status: r.status as OutfitStatus,
  photoPath: r.photo_path,
})

export const outfitToRow = (o: Omit<Outfit, 'id'>): Omit<OutfitRow, 'id'> => ({
  top_id: o.topId,
  bottom_id: o.bottomId,
  shoes_id: o.shoesId,
  layer_id: o.layerId ?? null,
  context: o.context,
  status: o.status,
  photo_path: o.photoPath ?? null,
})

export const dayPlanFromRow = (r: DayPlanRow): DayPlan => ({
  date: r.date,
  context: r.context as Context | null,
  outfitId: r.outfit_id,
  changed: r.changed,
})

export const dayPlanToRow = (p: DayPlan): DayPlanRow => ({
  date: p.date,
  context: p.context,
  outfit_id: p.outfitId,
  changed: p.changed,
})
