import { useCallback, useEffect, useRef, useState } from 'react'
import { app, useApp } from '../app-state.ts'
import { hub, useHub } from '../arduino.ts'
import type { Hit } from '../serial/protocol.ts'
import { wakeSound } from '../sound/clicks.ts'
import { play } from '../sound/replay.ts'
import { lights } from './lights.ts'

interface Options {
  pads: number
  simulate: () => Hit[] // what the made-up line plays when no Arduino is connected
  speed?: number // plays made-up hits faster, for tests with 100 strokes
  onDone: (hits: Hit[], simulated: boolean) => void
}

/** Collects one take, from the Arduino or the simulator. Record and all the tests share it. */
export function useTake({ pads, simulate, speed, onDone }: Options) {
  const { source } = useApp()
  const { status } = useHub()
  const [count, setCount] = useState<number | null>(null) // null when not recording
  const [message, setMessage] = useState<string | null>(null)
  const take = useRef<{ hits: Hit[]; simulated: boolean; stop: () => void } | null>(null)

  const end = () => {
    const t = take.current
    take.current = null
    t?.stop()
    setCount(null)
    return t
  }
  const stop = () => {
    const t = end()
    if (!t) return
    if (t.hits.length) onDone(t.hits, t.simulated)
    else setMessage('No hits came in. Try the tap test on the Connect screen.')
  }
  const start = () => {
    if (take.current) return
    const simulated = app.get().source === 'simulator'
    if (!simulated && hub.get().status !== 'ready') return
    setMessage(null)
    setCount(0)
    const hits: Hit[] = []
    const add = (h: Hit) => {
      hits.push(h)
      setCount(hits.length)
    }
    if (simulated) {
      wakeSound()
      const onHit = (h: Hit) => {
        add(h)
        lights.flash(h.pad)
      }
      take.current = { hits, simulated, stop: play(simulate(), { pads, speed, onHit, onEnd: stop }) }
      return
    }
    const stopHits = hub.onHit(add)
    const { starts } = hub.get()
    // Unplugging restarts the Arduino's clock, so hits from before and after can't be in one rep.
    const stopWatching = hub.listen(() => {
      const now = hub.get()
      if (now.status === 'ready' && now.starts === starts) return
      end()
      setMessage('The Arduino disconnected, so that rep was thrown out. Run it again once it’s back.')
    })
    take.current = {
      hits,
      simulated,
      stop: () => {
        stopHits()
        stopWatching()
      },
    }
  }
  // Leaving the screen drops a half-finished take instead of recording on in the background.
  useEffect(
    () => () => {
      take.current?.stop()
      take.current = null
    },
    [],
  )
  // Always the newest start, for "Run it again", which can't press the button itself.
  const latest = useRef(start)
  useEffect(() => {
    latest.current = start
  })
  const startLatest = useCallback(() => latest.current(), [])

  return {
    recording: count !== null,
    count: count ?? 0,
    message,
    simulated: source === 'simulator',
    canStart: source === 'simulator' || status === 'ready',
    start: startLatest,
    stop,
  }
}
export type Take = ReturnType<typeof useTake>
