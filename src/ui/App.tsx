import type { ComponentType } from 'react'
import { useApp } from '../app-state.ts'
import { SITE_NAME } from '../my-line.ts'
import { useRoute } from './route.ts'
import { Compare } from './screens/Compare.tsx'
import { Connect } from './screens/Connect.tsx'
import { Record } from './screens/Record.tsx'
import { Results } from './screens/Results.tsx'
import { Season } from './screens/Season.tsx'

const SCREENS: { path: string; name: string; Screen: ComponentType }[] = [
  { path: 'connect', name: 'Connect', Screen: Connect },
  { path: 'record', name: 'Record', Screen: Record },
  { path: 'results', name: 'Results', Screen: Results },
  { path: 'season', name: 'Season', Screen: Season },
  { path: 'compare', name: 'Compare', Screen: Compare },
]

export function App() {
  const route = useRoute()
  const { problem } = useApp()
  // An unknown address opens Results, because that's where a first visit should land.
  const current = SCREENS.find((s) => s.path === route) ?? SCREENS.find((s) => s.path === 'results')!
  return (
    <>
      <header className="top">
        <a className="site" href="#/results">
          {SITE_NAME}
        </a>
        <nav aria-label="Screens">
          {SCREENS.map((s) => (
            <a key={s.path} href={`#/${s.path}`} aria-current={s === current ? 'page' : undefined}>
              {s.name}
            </a>
          ))}
        </nav>
      </header>
      {problem && (
        <p className="warn" role="alert">
          {problem}
        </p>
      )}
      <current.Screen />
    </>
  )
}
