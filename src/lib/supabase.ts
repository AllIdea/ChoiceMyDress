import { createClient } from '@supabase/supabase-js'

// Les valeurs viennent de .env.local (jamais versionné). Voir .env.example.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error(
    'Configuration Supabase manquante : renseigner VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans .env.local.',
  )
}

export const supabase = createClient(url, key, {
  auth: {
    // Session conservée sur l'appareil : on ne se connecte qu'une fois (05_ARCHITECTURE, risques).
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
