import { useCallback, useEffect, useRef, useState } from 'react'
import type { Hit } from '../serial/protocol.ts'
import { wakeSound } from '../sound/clicks.ts'
import { play } from '../sound/replay.ts'
import { lights } from './lights.ts'

/** Plays one thing at a time, and goes quiet when the screen closes. */
export function usePlayer(pads: number) {
  const stopNow = useRef<(() => void) | null>(null)
  const [playing, setPlaying] = useState(false)

  const stop = useCallback(() => {
    stopNow.current?.()
    stopNow.current = null
    setPlaying(false)
  }, [])
  useEffect(() => () => stopNow.current?.(), [])

  const start = useCallback(
    (hits: Hit[], speed: number) => {
      stop()
      if (!hits.length) return
      wakeSound()
      setPlaying(true)
      stopNow.current = play(hits, { speed, pads, onHit: (h) => lights.flash(h.pad), onEnd: stop })
    },
    [pads, stop],
  )
  return { playing, start, stop }
}
