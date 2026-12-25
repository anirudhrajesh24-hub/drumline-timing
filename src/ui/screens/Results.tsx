import { useState } from 'react'
import { app, runItAgain, useApp } from '../../app-state.ts'
import { exportCsv, isSaved, saveCurrent } from '../../library.ts'
import type { Session } from '../../session.ts'
import { SETTINGS as S } from '../../settings.ts'
import { NOTE_SPEED, noteHits } from '../../sound/replay.ts'
import { isFast, readRep } from '../../stats/read-rep.ts'
import { sayFinding } from '../../stats/say.ts'
import { Counts } from '../Counts.tsx'
import { GapChart } from '../GapChart.tsx'
import { Headline } from '../Headline.tsx'
import { PadChart } from '../PadChart.tsx'
import { PadLine } from '../PadLine.tsx'
import { PadTable } from '../PadTable.tsx'
import { go } from '../route.ts'
import { Strip } from '../Strip.tsx'
import { Tally } from '../Tally.tsx'
import { usePlayer } from '../usePlayer.ts'

const SPEEDS = [
  { name: 'Full', speed: 1 },
  { name: 'Half', speed: 0.5 },
  { name: 'Quarter', speed: 0.25 },
]

export function Results() {
  const { session, index, saved } = useApp()
  const { setup } = session
  const rep = session.reps[index]!
  const result = readRep(rep, setup)
  const said = sayFinding(session, index)
  const { playing, start, stop } = usePlayer(setup.pads)
  const [speed, setSpeed] = useState(1)
  const again = () => {
    runItAgain()
    go('record')
  }

  return (
    <main>
      <Strip simulated={session.simulated}>
        {setup.exercise} at {setup.bpm}
      </Strip>
      <RepPicker session={session} index={index} />
      <Headline gap={result.sectionGap} said={said}>
        <div className="fix-it">
          <button onClick={again}>{said.pad ? 'Run it again' : 'Record another rep'}</button>
          {said.pad && <Tally streak={said.streak} />}
        </div>
      </Headline>
      {isFast(setup) && <p className="warn">Fast tempo, check the grouping.</p>}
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
                  onChange={() => {
                    setSpeed(s.speed)
                    if (playing) start(rep.hits, s.speed)
                  }}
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
        <Counts result={result} />
        <PadTable result={result} />
      </section>
      <div className="controls after">
        {isSaved(session, saved.sessions) ? (
          <p className="saved">Saved</p>
        ) : (
          <button className="primary" onClick={() => void saveCurrent()}>
            Save session
          </button>
        )}
        <button onClick={() => exportCsv(session)}>Export CSV</button>
      </div>
    </main>
  )
}

function RepPicker({ session, index }: { session: Session; index: number }) {
  const short = S.minReps - session.reps.length
  return (
    <div className="reps">
      {session.reps.length > 1 && (
        <fieldset className="choices">
          <legend>Rep</legend>
          {session.reps.map((r, i) => (
            <label key={r.id}>
              <input type="radio" name="rep" checked={i === index} onChange={() => app.set({ index: i })} />
              <span>{i + 1}</span>
            </label>
          ))}
        </fieldset>
      )}
      {short > 0 && session.id !== 'sample' && (
        <p>
          Get {short} more {short === 1 ? 'rep' : 'reps'}. It takes at least {S.minReps} to compare sessions.
        </p>
      )}
    </div>
  )
}
