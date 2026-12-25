import { useState } from 'react'
import type { Session } from '../../session.ts'
import { NOTE_SPEED, noteHits } from '../../sound/replay.ts'
import { readRep } from '../../stats/read-rep.ts'
import { sayFinding } from '../../stats/say.ts'
import { GapChart } from '../GapChart.tsx'
import { Headline } from '../Headline.tsx'
import { PadChart } from '../PadChart.tsx'
import { PadLine } from '../PadLine.tsx'
import { PadTable } from '../PadTable.tsx'
import { usePlayer } from '../usePlayer.ts'

const SPEEDS = [
  { name: 'Full', speed: 1 },
  { name: 'Half', speed: 0.5 },
  { name: 'Quarter', speed: 0.25 },
]

export function Results({ session, index }: { session: Session; index: number }) {
  const { setup } = session
  const rep = session.reps[index]!
  const result = readRep(rep, setup)
  const said = sayFinding(session, index)
  const { playing, start, stop } = usePlayer(setup.pads)
  const [speed, setSpeed] = useState(1)

  return (
    <main>
      <Headline gap={result.sectionGap} said={said} />
      <section className="floor" aria-label="Replay">
        <PadLine pads={setup.pads} named={said.pad} />
        <div className="controls">
          <button className="primary" onClick={() => (playing ? stop() : start(rep.hits, speed))}>
            {playing ? 'Stop' : 'Play the rep'}
          </button>
          <fieldset className="choices">
            <legend>Speed</legend>
            {SPEEDS.map((s) => (
              <label key={s.name}>
                <input
                  type="radio"
                  name="speed"
                  checked={speed === s.speed}
                  onChange={() => setSpeed(s.speed)}
                />
                <span>{s.name}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </section>
      <section className="sheet two-up">
        <GapChart result={result} onPlay={(n) => start(noteHits(result.notes[n]!), NOTE_SPEED)} />
        <PadChart result={result} pads={setup.pads} />
        <PadTable result={result} />
      </section>
    </main>
  )
}
