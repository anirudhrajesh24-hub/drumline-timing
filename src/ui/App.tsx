import { useState } from 'react'
import { SITE_NAME } from '../my-line.ts'
import { sampleSession } from '../sample.ts'
import { Results } from './screens/Results.tsx'
import { useRoute } from './route.ts'

const SCREENS = [{ path: 'results', name: 'Results' }]

export function App() {
  const route = useRoute() || 'results'
  const [session] = useState(sampleSession)
  const { exercise, bpm } = session.setup
  return (
    <>
      <header className="top">
        <a className="site" href="#/results">
          {SITE_NAME}
        </a>
        <nav aria-label="Screens">
          {SCREENS.map((s) => (
            <a key={s.path} href={`#/${s.path}`} aria-current={route === s.path ? 'page' : undefined}>
              {s.name}
            </a>
          ))}
        </nav>
      </header>
      <div className="now">
        <p>
          {exercise} at {bpm}
        </p>
        {session.simulated && <p className="simulated">Simulated</p>}
      </div>
      <Results session={session} index={0} />
    </>
  )
}
