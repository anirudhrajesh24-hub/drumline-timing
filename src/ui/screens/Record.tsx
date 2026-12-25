import { useEffect, useRef, useState } from 'react'
import { app, finishRep, useApp } from '../../app-state.ts'
import { keepSaved } from '../../library.ts'
import { EXERCISES } from '../../my-line.ts'
import type { Hit } from '../../serial/protocol.ts'
import { simOptions } from '../../sim/controls.ts'
import { simulate } from '../../sim/sim.ts'
import { wakeSound } from '../../sound/clicks.ts'
import { play } from '../../sound/replay.ts'
import { lights } from '../lights.ts'
import { PadLine } from '../PadLine.tsx'
import { go } from '../route.ts'
import { SetupForm } from '../SetupForm.tsx'
import { SimPanel } from '../SimPanel.tsx'
import { Strip } from '../Strip.tsx'

export function Record() {
  const { setup, sim, startNow } = useApp()
  const [count, setCount] = useState<number | null>(null) // null when not recording
  const taking = useRef<{ hits: Hit[]; stop: () => void } | null>(null)

  const finish = () => {
    const rep = taking.current
    if (!rep) return
    taking.current = null
    rep.stop()
    setCount(null)
    finishRep(rep.hits, true)
    void keepSaved()
    go('results')
  }
  const start = () => {
    if (taking.current) return
    wakeSound()
    const now = app.get()
    const notes = EXERCISES.find((e) => e.name === now.setup.exercise)?.notes ?? 32
    const hits: Hit[] = []
    setCount(0)
    const stop = play(simulate(simOptions(now.setup, now.sim, notes, Date.now())), {
      pads: now.setup.pads,
      onHit: (h) => {
        hits.push(h)
        lights.flash(h.pad)
        setCount(hits.length)
      },
      onEnd: finish,
    })
    taking.current = { hits, stop }
  }

  // "Run it again" lands here with startNow set.
  const startRef = useRef(start)
  useEffect(() => {
    startRef.current = start
  })
  useEffect(() => {
    if (!startNow) return
    app.set({ startNow: false })
    startRef.current()
  }, [startNow])
  // Leaving the screen throws away a half-finished rep instead of playing on in the background.
  useEffect(
    () => () => {
      taking.current?.stop()
      taking.current = null
    },
    [],
  )

  const recording = count !== null
  return (
    <main>
      <Strip simulated>{recording ? 'Recording' : 'Ready'}</Strip>
      <h1 className="page-title">Record a rep</h1>
      <SetupForm setup={setup} disabled={recording} onChange={(s) => app.set({ setup: s })} />
      <section className="floor record" aria-label="Recorder">
        <PadLine pads={setup.pads} />
        <div className="controls">
          <button className={recording ? 'huge stop' : 'huge primary'} onClick={recording ? finish : start}>
            {recording ? 'Stop' : 'Start'}
          </button>
          <p className="count" role="status">
            {recording ? `${count} hits` : ' '}
          </p>
        </div>
      </section>
      <SimPanel sim={sim} pads={setup.pads} disabled={recording} onChange={(s) => app.set({ sim: s })} />
    </main>
  )
}
