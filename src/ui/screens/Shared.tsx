import { useMemo } from 'react'
import { DamagedData } from '../../store/validate.ts'
import { unpackRep } from '../../store/share.ts'
import { BEAT_NAMES, type Session } from '../../session.ts'
import { RepView } from '../RepView.tsx'
import { useQuery } from '../route.ts'
import { Strip } from '../Strip.tsx'

function open(text: string): Session | null {
  try {
    return unpackRep(text)
  } catch (error) {
    if (error instanceof DamagedData) return null
    throw error
  }
}

export function Shared() {
  const packed = useQuery('r') ?? ''
  const session = useMemo(() => open(packed), [packed])
  if (!session)
    return (
      <main>
        <Strip simulated={false}>Shared rep</Strip>
        <h1 className="page-title">This link is broken.</h1>
        <p className="lead">Part of it is missing or changed. Ask for it again, and copy the whole thing.</p>
        <a href="#/results">Go to Results</a>
      </main>
    )
  const { bpm, notesPerBeat } = session.setup
  return (
    <main>
      <Strip simulated={session.simulated}>
        Shared rep: {BEAT_NAMES[notesPerBeat]?.toLowerCase() ?? `${notesPerBeat} notes per beat`} at {bpm}
      </Strip>
      <RepView session={session} index={0} />
    </main>
  )
}
