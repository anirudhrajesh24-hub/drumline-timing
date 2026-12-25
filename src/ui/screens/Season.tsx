import { useState } from 'react'
import { app, useApp } from '../../app-state.ts'
import { backUp, removeSession, restore } from '../../library.ts'
import { setupKey, type Session } from '../../session.ts'
import { alike, repGaps } from '../../stats/compare.ts'
import { mean } from '../../stats/stats.ts'
import { notBackedUp, REMIND_AFTER } from '../../store/backup.ts'
import { FileButton } from '../FileButton.tsx'
import { dateName, oneDecimal, setupName } from '../names.ts'
import { go } from '../route.ts'
import { SeasonChart } from '../SeasonChart.tsx'
import { SimTag, Title } from '../Strip.tsx'

export function Season() {
  const { sessions } = useApp().saved
  const [picked, setPicked] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const groups = [...new Map(sessions.map((s) => [setupKey(s), s])).entries()]
  // Start on whatever was played last.
  const key = picked && groups.some(([k]) => k === picked) ? picked : (groups.at(-1)?.[0] ?? null)
  const shown = key ? sessions.filter((s) => setupKey(s) === key) : []
  const waiting = notBackedUp(sessions.map((s) => s.id))

  const openSession = (session: Session) => {
    app.set({ session, setup: session.setup, index: session.reps.length - 1 })
    go('results')
  }

  return (
    <main>
      <Title simulated={shown[0]?.simulated ?? false}>
        <h1>Season</h1>
      </Title>
      <p className="lead">Sessions are saved on this laptop only, so back them up once in a while.</p>
      {waiting >= REMIND_AFTER && (
        <p className="warn">
          {waiting} sessions aren’t backed up. Browser data can get erased, so back them up now.
        </p>
      )}
      <div className="controls bar-below">
        <button
          onClick={() => {
            backUp()
            setMessage('Backed up. Keep that file somewhere other than this laptop.')
          }}
          disabled={!sessions.length}
        >
          Back up season
        </button>
        <FileButton label="Restore" accept=".json" onFile={(f) => void restore(f).then(setMessage)} />
        <p role="status">{message}</p>
      </div>

      {!sessions.length ? (
        <section className="sheet empty">
          <h2>No sessions yet</h2>
          <p>
            Record 3 reps, then hit Save on the Results screen. Do it again next week and you’ll see a line
            here.
          </p>
          <button className="primary" onClick={() => go('record')}>
            Record a rep
          </button>
        </section>
      ) : (
        <section className="sheet stack">
          <label className="field">
            <span>Show</span>
            <select value={key ?? ''} onChange={(e) => setPicked(e.target.value)}>
              {groups.map(([k, s]) => (
                <option key={k} value={k}>
                  {setupName(s)}
                </option>
              ))}
            </select>
          </label>
          <SeasonChart sessions={shown} />
          <div className="scroll" tabIndex={0} role="region" aria-label="Saved sessions">
            <table>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Exercise</th>
                  <th scope="col">Tempo</th>
                  <th scope="col">Reps</th>
                  <th scope="col">Section gap</th>
                  <th scope="col">
                    <span className="hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...sessions].reverse().map((s) => {
                  const gaps = repGaps(s)
                  return (
                    <tr key={s.id}>
                      <th scope="row">{dateName(s.startedAt)}</th>
                      <td>
                        {s.setup.exercise} {s.simulated && <SimTag />}
                      </td>
                      <td>{s.setup.bpm}</td>
                      <td>{s.reps.length}</td>
                      <td>{gaps.length ? `${oneDecimal(mean(gaps))} ms` : 'not enough hits'}</td>
                      <td className="row-actions">
                        {deleting === s.id ? (
                          <>
                            <button onClick={() => void removeSession(s.id).then(() => setDeleting(null))}>
                              Delete for good
                            </button>
                            <button onClick={() => setDeleting(null)}>Keep</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => openSession(s)}>Open</button>
                            {alike(s, sessions).length > 1 && (
                              <button onClick={() => go(`compare?with=${s.id}`)}>Compare</button>
                            )}
                            <button onClick={() => setDeleting(s.id)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}
