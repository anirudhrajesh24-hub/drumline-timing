import type { ComponentType } from 'react'
import { SITE_NAME } from '../my-line.ts'
import { useRoute } from './route.ts'
import { Record } from './screens/Record.tsx'
import { Results } from './screens/Results.tsx'

const SCREENS: { path: string; name: string; Screen: ComponentType }[] = [
  { path: 'record', name: 'Record', Screen: Record },
  { path: 'results', name: 'Results', Screen: Results },
]

export function App() {
  const route = useRoute()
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
      <current.Screen />
    </>
  )
}
