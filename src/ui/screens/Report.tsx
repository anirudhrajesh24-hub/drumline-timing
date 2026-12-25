import { useApp } from '../../app-state.ts'
import { SITE_NAME } from '../../my-line.ts'
import { SETTINGS as S } from '../../settings.ts'
import { repGaps } from '../../stats/compare.ts'
import { mainFinding } from '../../stats/main-finding.ts'
import { median } from '../../stats/stats.ts'
import { dateName, oneDecimal, plural } from '../names.ts'
import { SimTag, Strip } from '../Strip.tsx'

/** One page for the instructor's binder. */
export function Report() {
  const { session } = useApp()
  const { setup, reps, simulated, startedAt } = session
  const gaps = repGaps(session)
  const main = mainFinding(session)
  const facts = [
    ['Exercise', setup.exercise],
    ['Tempo', `${setup.bpm} bpm`],
    ['Pads', setup.pads],
    ['Reps', reps.length],
  ]
  return (
    <main>
      <div className="screen-only">
        <Strip simulated={simulated}>One page for your instructor</Strip>
        <p className="controls bar-below">
          <button className="primary" onClick={() => window.print()}>
            Print it
          </button>
          <a href="#/results">Back to Results</a>
        </p>
      </div>
      <article className="sheet report">
        <header>
          <h1>Rehearsal report</h1>
          <p>
            {SITE_NAME}, {dateName(startedAt)} {simulated && <SimTag />}
          </p>
          {simulated && <p>These hits were made up by the simulator. No one played them.</p>}
        </header>
        <dl className="facts">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="report-gaps">
          <p>
            <strong>{gaps.length ? oneDecimal(Math.min(...gaps)) : '--'} ms</strong> best section gap
          </p>
          <p>
            <strong>{gaps.length ? oneDecimal(median(gaps)) : '--'} ms</strong> typical section gap
          </p>
        </div>
        <h2>Main finding</h2>
        <p className="report-finding">{main.said.headline}</p>
        <p>
          Rep {main.index + 1}.{' '}
          {!main.said.habit &&
            reps.length > 1 &&
            `The same thing came up in ${main.reps} of ${plural(reps.length, 'rep')}.`}
          {reps.length < S.minReps && ` It takes at least ${S.minReps} reps to trust a session.`}
        </p>
        <h2>What to work on</h2>
        <p className="report-finding">{main.said.workOn}</p>
        <h2>Notes</h2>
        <div aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="write-here" />
          ))}
        </div>
        <footer>
          Section gap is the time from the first pad to the last pad on a typical note. Lower is tighter. Only
          compare reps with the same exercise, tempo and number of pads.
        </footer>
      </article>
    </main>
  )
}
