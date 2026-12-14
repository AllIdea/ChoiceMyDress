import { useState } from 'react'
import { LoginScreen } from './auth/LoginScreen'
import { useSession } from './auth/useSession'
import { useAppData } from './data/useAppData'
import { needsOnboarding, Onboarding } from './onboarding/Onboarding'
import { supabase } from './lib/supabase'

export default function App() {
  const session = useSession()

  if (session === undefined) return <main className="screen center muted">Chargement…</main>
  if (!session) return <LoginScreen />
  return <SignedIn email={session.user.email ?? ''} />
}

function SignedIn({ email }: { email: string }) {
  const { data, error, actions } = useAppData()
  // Décidé une seule fois au chargement : sinon, enregistrer la première tenue sûre
  // ferait quitter le premier lancement avant d'avoir pu en ajouter d'autres.
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null)
  if (data && showOnboarding === null) setShowOnboarding(needsOnboarding(data))

  if (error)
    return (
      <main className="screen center">
        <p className="error">{error}</p>
        <button onClick={actions.reload}>Réessayer</button>
      </main>
    )
  if (!data) return <main className="screen center muted">Chargement…</main>

  if (showOnboarding) {
    return <Onboarding data={data} actions={actions} onDone={() => setShowOnboarding(false)} />
  }

  // Les écrans Aujourd'hui et Semaine arrivent au lot 3.
  const validated = data.outfits.filter((o) => o.status === 'validee').length
  return (
    <main className="screen center">
      <h1>ChoiceMyDress</h1>
      <p>
        {data.items.filter((i) => !i.archived).length} pièces · {validated} tenue(s) sûre(s)
      </p>
      <p className="muted small">Connecté : {email}</p>
      <button className="secondary" onClick={() => supabase.auth.signOut()}>
        Se déconnecter
      </button>
    </main>
  )
}
