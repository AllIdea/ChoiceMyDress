import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

/** Connexion par lien envoyé par e-mail : pas de mot de passe à retenir. */
export function LoginScreen() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setState({ kind: 'sending' })
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    })
    setState(error ? { kind: 'error', message: error.message } : { kind: 'sent' })
  }

  return (
    <main className="screen center">
      <h1>ChoiceMyDress</h1>
      <p className="muted">Ta tenue du jour, sans y penser le matin.</p>

      {state.kind === 'sent' ? (
        <p className="notice">
          Un lien de connexion t'a été envoyé à <strong>{email}</strong>. Ouvre-le sur cet appareil.
        </p>
      ) : (
        <form onSubmit={submit} className="stack">
          <label htmlFor="email">Ton e-mail</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" disabled={state.kind === 'sending'}>
            {state.kind === 'sending' ? 'Envoi…' : 'Recevoir un lien de connexion'}
          </button>
          {state.kind === 'error' && <p className="error">{state.message}</p>}
        </form>
      )}
    </main>
  )
}
