import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Port 3000 : correspond à l'URL de redirection par défaut de Supabase Auth.
  server: { port: 3000, strictPort: true },
})
