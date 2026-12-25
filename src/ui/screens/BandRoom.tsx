import { useEffect } from 'react'
import { useApp } from '../../app-state.ts'
import { readRep } from '../../stats/read-rep.ts'
import { sayFinding } from '../../stats/say.ts'
import { Headline } from '../Headline.tsx'
import { PadLine } from '../PadLine.tsx'
import { go } from '../route.ts'
import { SimTag } from '../Strip.tsx'

const leave = () => {
  if (document.fullscreenElement) void document.exitFullscreen()
  go('results')
}

/** For a laptop on a music stand across the room: the number, the finding, the pads. */
export function BandRoom() {
  const { session, index } = useApp()
  const said = sayFinding(session, index)
  useEffect(() => {
    // Esc already leaves full screen, so it should leave this view too. Some browsers never went full screen.
    const changed = () => {
      if (!document.fullscreenElement) go('results')
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') leave()
    }
    document.addEventListener('fullscreenchange', changed)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('fullscreenchange', changed)
      document.removeEventListener('keydown', key)
    }
  }, [])
  return (
    <main className="band-room">
      <Headline gap={readRep(session.reps[index]!, session.setup).sectionGap} said={said} />
      <PadLine pads={session.setup.pads} named={said.pad} />
      <div className="band-corner">
        {session.simulated && <SimTag />}
        <button onClick={leave}>Leave</button>
      </div>
    </main>
  )
}
