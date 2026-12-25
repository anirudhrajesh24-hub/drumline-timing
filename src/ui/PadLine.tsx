import { useEffect, useRef } from 'react'
import { lights } from './lights.ts'

const STEP = 132 // from the middle of one pad to the next
const FLASH_MS = 110

interface Props {
  pads: number
  named?: { pad: number; side: 'early' | 'late' } | null
}

/** Gum rubber on a black cut-corner base, in the slight curve a line stands in. */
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
    <svg
      ref={svg}
      className="pad-line"
      viewBox={`0 0 ${pads * STEP} 164`}
      preserveAspectRatio="xMinYMid"
      role="img"
      aria-label={label}
    >
      {Array.from({ length: pads }, (_, i) => {
        const drop = middle ? ((i - middle) / middle) ** 2 * 14 : 0
        const isNamed = named?.pad === i + 1
        return (
          <g key={i} data-pad={i + 1} transform={`translate(${(i + 0.5) * STEP} ${64 + drop})`}>
            <path className="base" d="M-24-56H24L56-24V24L24 56H-24L-56 24V-24Z" />
            <circle className="rubber" r="47" />
            <circle className="struck" r="47" />
            <text className="number" y="10">
              {i + 1}
            </text>
            {/* Four short strokes jump off the pad, so a hit reads without color. */}
            <path className="spark" d="M-44-44L-57-57M44-44L57-57M-44 44L-57 57M44 44L57 57" />
            {isNamed && (
              <>
                <path className="named" d="M-26-61H26L61-26V26L26 61H-26L-61 26V-26Z" />
                <text className="side" y="84">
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
