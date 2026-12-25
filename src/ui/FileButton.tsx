import { useRef } from 'react'

interface Props {
  label: string
  accept: string
  onFile: (file: File) => void
}

/** The browser's own file box can't be styled, so a normal button opens it. */
export function FileButton({ label, accept, onFile }: Props) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <button onClick={() => input.current?.click()}>{label}</button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        aria-label={label}
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = '' // so picking the same file again still counts as a change
          if (file) onFile(file)
        }}
      />
    </>
  )
}
