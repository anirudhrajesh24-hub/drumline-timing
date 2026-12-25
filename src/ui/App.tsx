import { useEffect, useRef, type ComponentType } from 'react'
import { useApp } from '../app-state.ts'
import { SITE_NAME } from '../my-line.ts'
import { useRoute } from './route.ts'
import { BandRoom } from './screens/BandRoom.tsx'
import { Compare } from './screens/Compare.tsx'
import { Connect } from './screens/Connect.tsx'
import { EarTest } from './screens/EarTest.tsx'
import { HardwareTests } from './screens/HardwareTests.tsx'
import { HowItWorks } from './screens/HowItWorks.tsx'
import { Record } from './screens/Record.tsx'
import { Report } from './screens/Report.tsx'
import { Results } from './screens/Results.tsx'
import { Season } from './screens/Season.tsx'
import { Shared } from './screens/Shared.tsx'

const SCREENS: { path: string; name: string; Screen: ComponentType }[] = [
  { path: 'connect', name: 'Connect', Screen: Connect },
  { path: 'record', name: 'Record', Screen: Record },
  { path: 'results', name: 'Results', Screen: Results },
  { path: 'season', name: 'Season', Screen: Season },
  { path: 'compare', name: 'Compare', Screen: Compare },
  { path: 'tests', name: 'Hardware tests', Screen: HardwareTests },
  { path: 'ear', name: 'Ear test', Screen: EarTest },
  { path: 'how', name: 'How it works', Screen: HowItWorks },
]

/** Reached from a button or a link, so they aren't in the header. */
const HIDDEN = [
  { path: 'report', name: 'Report', Screen: Report },
  { path: 'shared', name: 'Shared rep', Screen: Shared },
]

export function App() {
  const route = useRoute()
  const { problem } = useApp()
  // An unknown address opens Results, because that's where a first visit should land.
  const current =
    [...SCREENS, ...HIDDEN].find((s) => s.path === route) ?? SCREENS.find((s) => s.path === 'results')!
  // The tabs scroll sideways on a phone, so keep the current one in view.
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const tab = nav.current?.querySelector<HTMLElement>('[aria-current]')
    if (tab) nav.current!.scrollLeft = tab.offsetLeft - nav.current!.offsetLeft - 40
  }, [current])

  if (route === 'band') return <BandRoom />
  return (
    <>
      <header className="top">
        <a className="site" href="#/results">
          {SITE_NAME}
        </a>
        <nav ref={nav} aria-label="Screens">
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
