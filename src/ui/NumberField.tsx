import { useState } from 'react'

interface Props {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  disabled?: boolean
}

/** Lets you type freely, but only passes on numbers in range. Otherwise "1" on the way to "120" would count. */
export function NumberField({ label, value, min, max, onChange, disabled }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const bad = draft !== null && !(Number(draft) >= min && Number(draft) <= max)
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        disabled={disabled}
        value={draft ?? value}
        aria-invalid={bad}
        onChange={(e) => {
          const n = Number(e.target.value)
          setDraft(e.target.value)
          if (e.target.value !== '' && n >= min && n <= max) onChange(n)
        }}
        onBlur={() => setDraft(null)}
      />
      {bad && (
        <small>
          {min} to {max}
        </small>
      )}
    </label>
  )
}
