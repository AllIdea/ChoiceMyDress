import { LoginScreen } from './auth/LoginScreen'
import { useSession } from './auth/useSession'
import { supabase } from './lib/supabase'

export default function App() {
  const session = useSession()

  if (session === undefined) return <main className="screen center muted">Chargement…</main>
  if (!session) return <LoginScreen />

  // Les écrans (Aujourd'hui, Semaine, Garde-robe, À essayer) arrivent dans les lots suivants.
  return (
    <main className="screen center">
      <h1>ChoiceMyDress</h1>
      <p>Connecté : {session.user.email}</p>
      <button className="secondary" onClick={() => supabase.auth.signOut()}>
        Se déconnecter
      </button>
    </main>
  )
}
