import { useState } from 'react'
import { useApp } from '../../app-state.ts'
import { WORDS } from '../../my-line.ts'
import type { Session } from '../../session.ts'
import { SETTINGS as S } from '../../settings.ts'
import { alike, compare, repGaps, type Comparison } from '../../stats/compare.ts'
import { CompareChart } from '../CompareChart.tsx'
import { dateName, oneDecimal, plural, setupName } from '../names.ts'
import { go } from '../route.ts'
import { Strip } from '../Strip.tsx'

const headline = (c: Comparison) =>
  ({
    improved: 'Improved.',
    normal: 'Within normal variation.',
    wider: `Wider than normal variation. This one was ${WORDS.messier}.`,
    unknown: 'Not enough reps to judge.',
  })[c.verdict]

const detail = (c: Comparison) => {
  if (c.limit === null)
    return 'Play each session at least 2 times, so we know how much a normal rep moves around.'
  const change = c.after - c.before
  return `The average gap ${change < 0 ? 'dropped' : 'grew'} ${oneDecimal(Math.abs(change))} ms. It takes ${oneDecimal(c.limit)} ms to beat normal rep-to-rep variation.`
}

export function Compare() {
  const { sessions } = useApp().saved
  const linked = new URLSearchParams(window.location.hash.split('?')[1]).get('with')
  const pairs = sessions.filter((s) => alike(s, sessions).length > 1)
  const [picked, setPicked] = useState<[string | null, string | null]>([null, linked])

  const find = (id: string | null) => pairs.find((s) => s.id === id)
  const after = find(picked[1]) ?? pairs.at(-1)
  const others = after ? alike(after, pairs).filter((s) => s.id !== after.id) : []
  const before = others.find((s) => s.id === picked[0]) ?? others[0]

  if (!after || !before)
    return (
      <main>
        <Strip simulated={false}>Two sessions, side by side</Strip>
        <h1 className="page-title">Compare</h1>
        <section className="sheet empty">
          <h2>Nothing to compare yet</h2>
          <p>Save two sessions of the same exercise, at the same tempo, with the same number of pads.</p>
          <button className="primary" onClick={() => go('record')}>
            Record a rep
          </button>
        </section>
      </main>
    )

  const result = compare(before, after, sessions)
  const name = (s: Session) => `${dateName(s.startedAt)}, ${time(s)}, ${plural(s.reps.length, 'rep')}`
  const short = [before, after].some((s) => repGaps(s).length < S.minReps)
  return (
    <main>
      <Strip simulated={after.simulated}>{setupName(after).replace(' (simulated)', '')}</Strip>
      <h1 className="page-title">{result ? headline(result) : 'These reps can’t be measured.'}</h1>
      {result && (
        <p className="lead">
          {detail(result)}
          {result.limit !== null && result.early && <strong> This is an early estimate.</strong>}
        </p>
      )}
      {short && <p className="warn">Get at least {S.minReps} reps in each session before you trust this.</p>}
      <div className="fields bar-below">
        <label className="field">
          <span>Before</span>
          <select value={before.id} onChange={(e) => setPicked([e.target.value, after.id])}>
            {others.map((s) => (
              <option key={s.id} value={s.id}>
                {name(s)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>After</span>
          <select value={after.id} onChange={(e) => setPicked([before.id, e.target.value])}>
            {pairs.map((s) => (
              <option key={s.id} value={s.id}>
                {setupName(s)}: {name(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className="sheet">
        <CompareChart before={repGaps(before)} after={repGaps(after)} />
      </section>
    </main>
  )
}

const time = (s: Session) =>
  new Date(s.startedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
