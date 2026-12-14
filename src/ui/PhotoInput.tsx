import { useEffect, useState } from 'react'

/** Champ photo facultatif : ouvre l'appareil photo sur téléphone, avec aperçu. */
export function PhotoInput({ file, onChange, label = 'Ajouter une photo' }: {
  file: File | null
  onChange: (file: File | null) => void
  label?: string
}) {
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="photo-input">
      {preview && <img src={preview} alt="Aperçu" />}
      <label className="button secondary">
        {file ? 'Changer la photo' : label}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </label>
      {file && (
        <button type="button" className="link" onClick={() => onChange(null)}>
          Retirer
        </button>
      )}
    </div>
  )
}
