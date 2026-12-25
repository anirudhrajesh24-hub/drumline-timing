import { app, runItAgain, useApp } from '../../app-state.ts'
import { exportCsv, isSaved, saveCurrent } from '../../library.ts'
import type { Session } from '../../session.ts'
import { SETTINGS as S } from '../../settings.ts'
import { sayFinding } from '../../stats/say.ts'
import { RepView } from '../RepView.tsx'
import { go } from '../route.ts'
import { ShareButton } from '../ShareButton.tsx'
import { Title } from '../Strip.tsx'
import { Tally } from '../Tally.tsx'

export function Results() {
  const { session, index, saved } = useApp()
  const { setup } = session
  const said = sayFinding(session, index)
  const again = () => {
    runItAgain()
    go('record')
  }
  const bandRoom = () => {
    // Phones can refuse full screen. The view still works without it.
    void document.documentElement.requestFullscreen?.().catch(() => {})
    go('band')
  }

  return (
    <main>
      <Title simulated={session.simulated}>
        <p>
          {setup.exercise} at {setup.bpm}
        </p>
      </Title>
      <RepPicker session={session} index={index} />
      <RepView session={session} index={index}>
        <div className="fix-it">
          <button onClick={again}>{said.pad ? 'Run it again' : 'Record another rep'}</button>
          {said.pad && <Tally streak={said.streak} />}
        </div>
      </RepView>
      <div className="controls after">
        {isSaved(session, saved.sessions) ? (
          <p className="saved">Saved</p>
        ) : (
          <button className="primary" onClick={() => void saveCurrent()}>
            Save session
          </button>
        )}
        <button onClick={bandRoom}>Band room view</button>
        <a className="button" href="#/report">
          Rehearsal report
        </a>
        <button onClick={() => exportCsv(session)}>Export CSV</button>
        <ShareButton session={session} rep={session.reps[index]!} />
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
