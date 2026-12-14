import { useState } from 'react'
import type { AppActions, AppData } from '../data/useAppData'
import { RhythmStep } from './RhythmStep'
import { SafeOutfitsStep } from './SafeOutfitsStep'
import { WardrobeStep } from './WardrobeStep'

type Step = 'rhythm' | 'wardrobe' | 'outfits'

/** Étape de reprise : on reprend là où l'utilisateur s'est arrêté. */
export function initialStep(data: AppData): Step {
  if (!data.settings) return 'rhythm'
  const active = data.items.filter((i) => !i.archived)
  const hasBasics = ['haut', 'bas', 'chaussures'].every((t) => active.some((i) => i.type === t))
  return hasBasics ? 'outfits' : 'wardrobe'
}

/** Le premier lancement est terminé dès qu'il existe au moins une tenue validée. */
export function needsOnboarding(data: AppData): boolean {
  return !data.settings || !data.outfits.some((o) => o.status === 'validee')
}

/** Premier lancement : rythme → garde-robe → tenues sûres (UC1, UC2, UC4). */
export function Onboarding({ data, actions, onDone }: { data: AppData; actions: AppActions; onDone: () => void }) {
  const [step, setStep] = useState<Step>(() => initialStep(data))

  return (
    <main className="screen">
      {step === 'rhythm' && (
        <RhythmStep
          initial={data.settings}
          onSave={async (s) => {
            await actions.saveSettings(s)
            setStep('wardrobe')
          }}
        />
      )}
      {step === 'wardrobe' && (
        <WardrobeStep items={data.items} outfits={data.outfits} actions={actions} onNext={() => setStep('outfits')} />
      )}
      {step === 'outfits' && (
        <SafeOutfitsStep
          items={data.items}
          outfits={data.outfits}
          actions={actions}
          onBack={() => setStep('wardrobe')}
          onDone={onDone}
        />
      )}
    </main>
  )
}
