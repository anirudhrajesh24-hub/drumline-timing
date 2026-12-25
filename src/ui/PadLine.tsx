import { useEffect, useRef } from 'react'
import { lights } from './lights.ts'

const STEP = 132 // from the middle of one pad to the next
const FLASH_MS = 110

interface Props {
  pads: number
  named?: { pad: number; side: 'early' | 'late' } | null
}

/** Gum rubber on a cut-corner maple base, standing in the slight curve a line stands in. */
export function PadLine({ pads, named }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const timers = new Map<number, number>()
    const stop = lights.listen((pad) => {
      const el = svg.current?.querySelector(`[data-pad="${pad}"]`)
      if (!el) return
      el.classList.add('lit')
      clearTimeout(timers.get(pad))
      timers.set(
        pad,
        window.setTimeout(() => el.classList.remove('lit'), FLASH_MS),
      )
    })
    return () => {
      stop()
      timers.forEach((t) => clearTimeout(t))
    }
  }, [])

  const middle = (pads - 1) / 2
  const label = named ? `${pads} practice pads. Pad ${named.pad} is ${named.side}.` : `${pads} practice pads`
  return (
    <svg ref={svg} className="pad-line" viewBox={`0 0 ${pads * STEP} 176`} role="img" aria-label={label}>
      {Array.from({ length: pads }, (_, i) => {
        const drop = middle ? ((i - middle) / middle) ** 2 * 14 : 0
        const isNamed = named?.pad === i + 1
        return (
          <g key={i} data-pad={i + 1} transform={`translate(${(i + 0.5) * STEP} ${64 + drop})`}>
            <path className="base" d="M-34-58H34L58-34V34L34 58H-34L-58 34V-34Z" />
            <path className="grain" d="M-46-41Q-20-47 20-51M-54 38Q-30 50 26 54M50-30Q55 0 49 34" />
            <circle className="rubber" r="45" />
            <circle className="struck" r="45" />
            <circle className="ring" r="37" />
            <text className="number" y="11">
              {i + 1}
            </text>
            {/* Four short strokes jump off the pad, so a hit reads without color. */}
            <path className="spark" d="M-47-47L-60-60M47-47L60-60M-47 47L-60 60M47 47L60 60" />
            {isNamed && (
              <>
                <rect className="tape" x="-36" y="68" width="72" height="26" />
                <text className="tape-word" y="87">
                  {named.side}
                </text>
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
}
