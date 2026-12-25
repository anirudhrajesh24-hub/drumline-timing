import { useEffect } from 'react'
import { app, finishRep, useApp } from '../../app-state.ts'
import { keepSaved } from '../../library.ts'
import { EXERCISES } from '../../my-line.ts'
import { simOptions } from '../../sim/controls.ts'
import { simulate } from '../../sim/sim.ts'
import { PadLine } from '../PadLine.tsx'
import { go } from '../route.ts'
import { SetupForm } from '../SetupForm.tsx'
import { SimPanel } from '../SimPanel.tsx'
import { Strip } from '../Strip.tsx'
import { TakeButton } from '../TakeButton.tsx'
import { useTake } from '../useTake.ts'

export function Record() {
  const { setup, sim, startNow } = useApp()
  const take = useTake({
    pads: setup.pads,
    simulate: () => {
      const notes = EXERCISES.find((e) => e.name === setup.exercise)?.notes ?? 32
      return simulate(simOptions(setup, sim, notes, Date.now()))
    },
    onDone: (hits, simulated) => {
      finishRep(hits, simulated)
      void keepSaved()
      go('results')
    },
  })

  // "Run it again" lands here with startNow set.
  const { start } = take
  useEffect(() => {
    if (!startNow) return
    app.set({ startNow: false })
    start()
  }, [startNow, start])

  return (
    <main>
      <Strip simulated={take.simulated}>{take.recording ? 'Recording' : 'Ready'}</Strip>
      <h1 className="page-title">Record a rep</h1>
      <SetupForm
        setup={setup}
        disabled={take.recording}
        lockPads={!take.simulated}
        onChange={(s) => app.set({ setup: s })}
      />
      <section className="floor record" aria-label="Recorder">
        <PadLine pads={setup.pads} />
        <TakeButton take={take} />
      </section>
      {take.simulated && (
        <SimPanel
          sim={sim}
          pads={setup.pads}
          disabled={take.recording}
          onChange={(s) => app.set({ sim: s })}
        />
      )}
    </main>
  )
}
