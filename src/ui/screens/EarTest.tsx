import { useState } from 'react'
import { app, useApp } from '../../app-state.ts'
import { saveCheck } from '../../library.ts'
import { WORDS } from '../../my-line.ts'
import type { Hit } from '../../serial/protocol.ts'
import { newId, newRep, type Setup } from '../../session.ts'
import { simulate } from '../../sim/sim.ts'
import { EAR_REPS, earResult } from '../../stats/ear.ts'
import { readRep } from '../../stats/read-rep.ts'
import { savedEar, type EarData } from '../../store/saved-checks.ts'
import { dateName } from '../names.ts'
import { PadLine } from '../PadLine.tsx'
import { Scatter } from '../Scatter.tsx'
import { SetupForm } from '../SetupForm.tsx'
import { SimTag, Strip } from '../Strip.tsx'
import { TakeButton } from '../TakeButton.tsx'
import { usePlayer } from '../usePlayer.ts'
import { useTake } from '../useTake.ts'

interface Run {
  id: string
  simulated: boolean
  data: EarData
}

export function EarTest() {
  const { saved, setup, source } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)
  const runs = saved.checks
    .filter((c) => c.kind === 'ear')
    .sort((a, b) => b.at.localeCompare(a.at))
    .flatMap((c) => {
      const data = savedEar(c.data)
      return data ? [{ id: c.id, at: c.at, simulated: c.simulated, data }] : []
    })
  const open = runs.find((r) => r.id === openId)
  const [fresh, setFresh] = useState<Run | null>(null)
  const run = open ?? fresh

  if (run && run.data.reps.length < EAR_REPS)
    return <Listen key={run.id} run={run} onStop={() => setOpenId(null)} />
  if (run) return <Answer run={run} onBack={() => setOpenId(null)} />

  const start = () => {
    const next = { id: newId(), simulated: source === 'simulator', data: { setup, reps: [] } }
    setFresh(next)
    setOpenId(next.id)
  }
  return (
    <main>
      <Strip simulated={source === 'simulator'}>Does the number match what an instructor hears?</Strip>
      <h1 className="page-title">Ear test</h1>
      <section className="sheet stack">
        <p className="lead">
          Your instructor listens to {EAR_REPS} reps and scores each one from 1 ({WORDS.messy}) to 10 (
          {WORDS.tight}). The numbers stay hidden until every rep is scored, so they can’t sway the scores.
        </p>
        <SetupForm
          setup={setup}
          disabled={false}
          lockPads={source === 'arduino'}
          onChange={(s) => app.set({ setup: s })}
        />
        <p>
          Use one exercise for all {EAR_REPS}. Play some reps {WORDS.messy} on purpose, so there’s a real
          range to score.
        </p>
        <div>
          <button className="primary" onClick={start}>
            Start a new ear test
          </button>
        </div>
      </section>
      {runs.length > 0 && (
        <section className="sheet stack result">
          <h2>Saved ear tests</h2>
          <table>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{dateName(r.at)}</th>
                  <td>
                    {r.data.setup.exercise} at {r.data.setup.bpm} {r.simulated && <SimTag />}
                  </td>
                  <td>
                    {r.data.reps.length} of {EAR_REPS}
                  </td>
                  <td>
                    <button onClick={() => setOpenId(r.id)}>
                      {r.data.reps.length < EAR_REPS ? 'Keep going' : 'Open'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  )
}

/** Shows no gap, no finding, no chart. Anything on this screen could tip off the listener. */
function Listen({ run, onStop }: { run: Run; onStop: () => void }) {
  const { setup, reps } = run.data
  const { source } = useApp()
  const [heard, setHeard] = useState<Hit[] | null>(null)
  const player = usePlayer(setup.pads)
  const take = useTake({
    pads: setup.pads,
    simulate: () => madeUpRep(setup),
    onDone: (hits) => setHeard(hits),
  })
  // Finishing a real test with made-up reps, or the other way round, would ruin it.
  const wrongSource = run.simulated !== (source === 'simulator')
  const score = async (n: number) => {
    if (!heard) return
    player.stop()
    const saved = await saveCheck(
      'ear',
      run.simulated,
      { setup, reps: [...reps, { hits: heard, score: n }] },
      run.id,
    )
    if (saved) setHeard(null)
  }
  return (
    <main>
      <Strip simulated={run.simulated}>
        {setup.exercise} at {setup.bpm}
      </Strip>
      <h1 className="page-title">
        Rep {reps.length + 1} of {EAR_REPS}
      </h1>
      {wrongSource && (
        <p className="warn">
          {run.simulated
            ? 'This test was started with the simulator. Switch back to it on the Connect screen.'
            : 'This test uses real reps. Connect the Arduino to keep going.'}
        </p>
      )}
      <section className="floor record" aria-label="Listen">
        <PadLine pads={setup.pads} />
        {!wrongSource && !heard && <TakeButton take={take} />}
      </section>
      {heard && (
        <section className="sheet stack">
          <h2>How {WORDS.tight} was that?</h2>
          <div className="scores">
            {Array.from({ length: 10 }, (_, i) => (
              <button key={i} onClick={() => void score(i + 1)}>
                {i + 1}
              </button>
            ))}
          </div>
          <p className="ends scores-ends">
            <span>{WORDS.messy}</span>
            <span>{WORDS.tight}</span>
          </p>
          <div className="controls">
            <button onClick={() => player.start(heard, 1)}>Hear it again</button>
            <button onClick={() => setHeard(null)}>Throw it out</button>
          </div>
        </section>
      )}
      <p className="after">
        <button onClick={onStop}>Finish later</button>
      </p>
    </main>
  )
}

/** A different mess every time, from very clean to very dirty. */
function madeUpRep({ pads, bpm, notesPerBeat }: Setup): Hit[] {
  return simulate({ pads, bpm, notesPerBeat, notes: 16, sdMs: 1 + Math.random() * 14, seed: Date.now() })
}

function Answer({ run, onBack }: { run: Run; onBack: () => void }) {
  const { setup, reps } = run.data
  const measured = reps.flatMap((r) => {
    const gap = readRep(newRep(r.hits), setup).sectionGap
    return gap === null ? [] : [{ gap, score: r.score }]
  })
  const [gaps, scores] = [measured.map((m) => m.gap), measured.map((m) => m.score)]
  const result = earResult(gaps, scores)
  return (
    <main>
      <Strip simulated={run.simulated}>
        {setup.exercise} at {setup.bpm}
      </Strip>
      <h1 className="page-title">
        {result?.sentence ?? 'There’s nothing to compare. Every score or every gap was the same.'}
      </h1>
      {result && (
        <p className="lead">
          Correlation {result.correlation.toFixed(2)}, 95% interval {result.ci.low.toFixed(2)} to{' '}
          {result.ci.high.toFixed(2)}, from {measured.length} reps. Minus 1 is perfect agreement, because a
          bigger gap should get a lower score.{' '}
          {!result.agrees && 'The interval has to stay below zero before this counts.'}
        </p>
      )}
      <section className="sheet stack">
        <Scatter gaps={gaps} scores={scores} />
        <div>
          <button onClick={onBack}>All ear tests</button>
        </div>
      </section>
    </main>
  )
}
