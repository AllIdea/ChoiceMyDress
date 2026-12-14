import { supabase } from '../lib/supabase'

// Photos : réduites dans le navigateur avant envoi (chargement rapide le matin),
// stockées dans le bucket privé « photos », dossier <user_id>/.

const MAX_SIZE = 1080
const QUALITY = 0.8

/** Dimensions réduites en gardant les proportions. Exporté pour les tests. */
export function fitWithin(width: number, height: number, max = MAX_SIZE): { width: number; height: number } {
  const ratio = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) }
}

async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const { width, height } = fitWithin(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Compression impossible'))), 'image/jpeg', QUALITY),
  )
}

/** Envoie une photo et renvoie son chemin dans le stockage. */
export async function uploadPhoto(file: File): Promise<string> {
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('Non connecté')
  const path = `${data.user.id}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage
    .from('photos')
    .upload(path, await compress(file), { contentType: 'image/jpeg' })
  if (error) throw new Error(error.message)
  return path
}

/** Adresse temporaire (1 h) pour afficher une photo privée. */
export async function photoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('photos').createSignedUrl(path, 3600)
  if (error) throw new Error(error.message)
  return data.signedUrl
}
