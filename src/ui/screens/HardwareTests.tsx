import { useState, type ReactNode } from 'react'
import { useApp } from '../../app-state.ts'
import { useHub } from '../../arduino.ts'
import { saveCheck } from '../../library.ts'
import type { Hit } from '../../serial/protocol.ts'
import { BEAT_NAMES } from '../../session.ts'
import { simulate } from '../../sim/sim.ts'
import { bleed, MISS_TEMPOS, misses, samePad, STROKES } from '../../stats/checks.ts'
import { savedBleed, savedMiss, savedSamePad } from '../../store/saved-checks.ts'
import type { SavedCheck } from '../../store/store.ts'
import { Histogram } from '../Histogram.tsx'
import { dateName, plural } from '../names.ts'
import { PadLine } from '../PadLine.tsx'
import { SimTag, Strip } from '../Strip.tsx'
import { TakeButton } from '../TakeButton.tsx'
import { useTake } from '../useTake.ts'

const TESTS = [
  { id: 'same', name: 'Same pad', Test: SamePadTest },
  { id: 'bleed', name: 'Bleed', Test: BleedTest },
  { id: 'miss', name: 'Misses', Test: MissTest },
]

export function HardwareTests() {
  const { source } = useApp()
  const [open, setOpen] = useState('same')
  const { Test } = TESTS.find((t) => t.id === open)!
  return (
    <main>
      <Strip simulated={source === 'simulator'}>
        {source === 'simulator'
          ? 'No Arduino connected. These would only be practice runs.'
          : 'Reading the Arduino'}
      </Strip>
      <h1 className="page-title">Hardware tests</h1>
      <p className="lead">
        Do these before trusting any numbers. Every run is saved, including the ones that fail.
      </p>
      <fieldset className="choices bar-below">
        <legend>Test</legend>
        {TESTS.map((t) => (
          <label key={t.id}>
            <input type="radio" name="test" checked={open === t.id} onChange={() => setOpen(t.id)} />
            <span>{t.name}</span>
          </label>
        ))}
      </fieldset>
      <Test key={open} />
    </main>
  )
}

function useRuns<T>(kind: string, read: (data: unknown) => T | null) {
  const { checks } = useApp().saved
  return checks
    .filter((c) => c.kind === kind)
    .flatMap((c) => {
      const data = read(c.data)
      return data ? [{ ...c, data }] : [] // a run damaged in a hand-edited backup is skipped
    })
    .sort((a, b) => b.at.localeCompare(a.at))
}

function PadPick({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (n: number) => void
}) {
  const { pads } = useHub()
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: pads ?? 6 }, (_, i) => (
          <option key={i}>{i + 1}</option>
        ))}
      </select>
    </label>
  )
}

function SamePadTest() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(2)
  const runs = useRuns('same-pad', savedSamePad)
  const take = useTake({
    pads: Math.max(a, b),
    speed: 5,
    simulate: () =>
      simulate({ pads: 2, notes: STROKES, sdMs: 0.3, notesPerBeat: 2, seed: Date.now() }).map((h) => ({
        ...h,
        pad: h.pad === 1 ? a : b,
      })),
    onDone: (hits, simulated) => void saveCheck('same-pad', simulated, { a, b, hits }),
  })
  const latest = runs[0]
  const result = latest && samePad(latest.data.hits, latest.data.a, latest.data.b)
  return (
    <>
      <section className="sheet stack">
        <Steps>
          <li>Put two sensors on ONE pad, side by side.</li>
          <li>Pick which two they are.</li>
          <li>Hit Start, play {STROKES} strokes on that pad, then hit Stop.</li>
        </Steps>
        <p>Both sensors feel the same stick, so any difference is the system’s own error.</p>
        <div className="fields">
          <PadPick label="First sensor" value={a} onChange={setA} />
          <PadPick label="Second sensor" value={b} onChange={setB} />
        </div>
        {a === b && <p className="warn">Pick two different sensors.</p>}
        <div className="floor">
          <PadLine pads={Math.max(2, a, b)} />
          {a !== b && <TakeButton take={take} />}
        </div>
      </section>
      {result && (
        <section className="sheet stack result">
          <Verdict
            check={latest}
            passed={result.passed}
            text={`${result.percent.toFixed(0)}% of hits were within 1 ms. The target is 95%.`}
          />
          <p>
            {plural(result.strikes, 'hit')}. Median error{' '}
            {result.medianError === null ? 'unknown' : `${result.medianError.toFixed(2)} ms`}.{' '}
            {result.unpaired} caught by only one sensor.
            {!result.enough && ` It takes ${STROKES} hits to count.`}
          </p>
          <Histogram values={result.differences} />
        </section>
      )}
      <Runs
        runs={runs}
        say={(d) => {
          const r = samePad(d.hits, d.a, d.b)
          return [`${r.percent.toFixed(0)}% within 1 ms, ${plural(r.strikes, 'hit')}`, r.passed]
        }}
      />
    </>
  )
}

function BleedTest() {
  const [struck, setStruck] = useState(1)
  const [beside, setBeside] = useState(2)
  const runs = useRuns('bleed', savedBleed)
  const take = useTake({
    pads: Math.max(struck, beside),
    speed: 5,
    simulate: () =>
      simulate({ pads: 1, notes: STROKES, notesPerBeat: 2, seed: Date.now() }).map((h) => ({
        ...h,
        pad: struck,
      })),
    onDone: (hits, simulated) => void saveCheck('bleed', simulated, { struck, beside, hits }),
  })
  const latest = runs[0]
  const result = latest && bleed(latest.data.hits, latest.data.struck, latest.data.beside)
  return (
    <>
      <section className="sheet stack">
        <Steps>
          <li>Set two pads next to each other, as close as you’d really play.</li>
          <li>Hit Start and play {STROKES} strokes on the first pad only. Play some of them hard.</li>
          <li>Hit Stop. The pad beside it should have recorded nothing.</li>
        </Steps>
        <div className="fields">
          <PadPick label="Pad you hit" value={struck} onChange={setStruck} />
          <PadPick label="Pad beside it" value={beside} onChange={setBeside} />
        </div>
        {struck === beside && <p className="warn">Pick two different pads.</p>}
        <div className="floor">
          <PadLine pads={Math.max(2, struck, beside)} />
          {struck !== beside && <TakeButton take={take} />}
        </div>
      </section>
      {result && (
        <section className="sheet stack result">
          <Verdict
            check={latest}
            passed={result.passed}
            text={`Pad ${latest.data.beside} recorded ${plural(result.leaked, 'hit')}. The target is 0.`}
          />
          <p>
            Pad {latest.data.struck} recorded {plural(result.struck, 'hit')}.
            {!result.enough && ` It takes ${STROKES} to count.`}
          </p>
        </section>
      )}
      <Runs
        runs={runs}
        say={(d) => {
          const r = bleed(d.hits, d.struck, d.beside)
          return [`${r.leaked} leaked, ${r.struck} struck`, r.passed]
        }}
      />
    </>
  )
}

function MissTest() {
  const [pad, setPad] = useState(1)
  const [bpm, setBpm] = useState(MISS_TEMPOS[0]!)
  const [notesPerBeat, setNotesPerBeat] = useState(2)
  const runs = useRuns('miss', savedMiss)
  const take = useTake({
    pads: pad,
    speed: 5,
    simulate: () =>
      simulate({ pads: 1, notes: STROKES, bpm, notesPerBeat, missChance: 0.01, seed: Date.now() }).map(
        (h) => ({
          ...h,
          pad,
        }),
      ),
    onDone: (hits, simulated) => void saveCheck('miss', simulated, { pad, bpm, notesPerBeat, hits }),
  })
  return (
    <>
      <section className="sheet stack">
        <Steps>
          <li>Pick a tempo and turn on a metronome.</li>
          <li>Hit Start and play exactly {STROKES} strokes on one pad. Count them.</li>
          <li>Hit Stop, then do the next tempo.</li>
        </Steps>
        <div className="fields">
          <PadPick label="Pad" value={pad} onChange={setPad} />
          <label className="field">
            <span>Tempo</span>
            <select value={bpm} onChange={(e) => setBpm(Number(e.target.value))}>
              {MISS_TEMPOS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Notes per beat</span>
            <select value={notesPerBeat} onChange={(e) => setNotesPerBeat(Number(e.target.value))}>
              {[1, 2, 4].map((n) => (
                <option key={n} value={n}>
                  {n} ({BEAT_NAMES[n]!.toLowerCase()})
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="floor">
          <PadLine pads={Math.max(2, pad)} />
          <TakeButton take={take} />
        </div>
      </section>
      <section className="sheet stack result">
        <h2>Latest at each tempo</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Tempo</th>
              <th scope="col">Found, of {STROKES}</th>
              <th scope="col">Extra</th>
              <th scope="col">Target 98</th>
            </tr>
          </thead>
          <tbody>
            {MISS_TEMPOS.map((t) => {
              const run = runs.find((r) => r.data.bpm === t)
              const r = run && misses(run.data.hits, run.data.pad, t, run.data.notesPerBeat)
              return (
                <tr key={t}>
                  <th scope="row">
                    {t} {run?.simulated && <SimTag />}
                  </th>
                  <td>{r?.found ?? 'not run'}</td>
                  <td>{r?.extras ?? ''}</td>
                  <td>
                    {r && (r.passed ? 'Passed' : r.found > STROKES ? 'Over 100, count again' : 'Failed')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
      <Runs
        runs={runs}
        say={(d) => {
          const r = misses(d.hits, d.pad, d.bpm, d.notesPerBeat)
          return [`${d.bpm} bpm: ${r.found} found, ${r.extras} extra`, r.passed]
        }}
      />
    </>
  )
}

const Steps = ({ children }: { children: ReactNode }) => <ol className="steps">{children}</ol>

function Verdict({ check, passed, text }: { check: SavedCheck; passed: boolean; text: string }) {
  return (
    <div>
      <p className="verdict">
        {passed ? 'Passed' : 'Did not pass'} {check.simulated && <SimTag />}
      </p>
      <p>
        <strong>{text}</strong>
      </p>
    </div>
  )
}

function Runs<T extends { hits: Hit[] }>({
  runs,
  say,
}: {
  runs: (Omit<SavedCheck, 'data'> & { data: T })[]
  say: (data: T) => [string, boolean]
}) {
  if (!runs.length) return null
  return (
    <details className="numbers history">
      <summary>Every run so far ({runs.length})</summary>
      <table>
        <tbody>
          {runs.map((r) => {
            const [text, passed] = say(r.data)
            return (
              <tr key={r.id}>
                <th scope="row">{dateName(r.at)}</th>
                <td>
                  {text} {r.simulated && <SimTag />}
                </td>
                <td>{passed ? 'Passed' : 'Did not pass'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </details>
  )
}
