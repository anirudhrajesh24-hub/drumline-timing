import { useMemo } from 'react'
import { DamagedData } from '../../store/validate.ts'
import { unpackRep } from '../../store/share.ts'
import { BEAT_NAMES, type Session } from '../../session.ts'
import { RepView } from '../RepView.tsx'
import { useQuery } from '../route.ts'
import { Title } from '../Strip.tsx'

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
        <Title simulated={false}>
          <h1>This link is broken.</h1>
        </Title>
        <p className="lead">Part of it is missing or changed. Ask for it again, and copy the whole thing.</p>
        <a href="#/results">Go to Results</a>
      </main>
    )
  const { bpm, notesPerBeat } = session.setup
  return (
    <main>
      <Title simulated={session.simulated}>
        <p>
          Shared rep: {BEAT_NAMES[notesPerBeat]?.toLowerCase() ?? `${notesPerBeat} notes per beat`} at {bpm}
        </p>
      </Title>
      <RepView session={session} index={0} />
    </main>
  )
}
