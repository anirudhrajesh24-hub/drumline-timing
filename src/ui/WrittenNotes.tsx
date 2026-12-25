interface Props {
  count: number
  perBeat: number
  left: number // where the first bar's column starts
  slot: number // width of one column
  top: number
}

const STEM = 24

/**
 * The exercise written out under the chart, one note under each bar, beamed by the beat. Easier to find
 * "the third sixteenth of beat 5" than "note 19". Assumes the rep starts on a beat, like our exercises do.
 */
export function WrittenNotes({ count, perBeat, left, slot, top }: Props) {
  if (slot < 7) return null // note heads would run together
  const head = Math.min(4.4, slot * 0.3)
  const x = (n: number) => left + (n + 0.5) * slot
  const stem = (n: number) => x(n) + head - 0.6
  const beams = perBeat >= 4 ? [0, 6] : perBeat > 1 ? [0] : []
  const beats = Array.from({ length: Math.ceil(count / perBeat) }, (_, b) => ({
    from: b * perBeat,
    to: Math.min(count, (b + 1) * perBeat) - 1,
  }))
  return (
    <g className="written" aria-hidden="true">
      {beats.map(({ from, to }) => (
        <g key={from}>
          {beams.map((down) => (
            // The last beat can be one note long. A short stub still shows what kind of note it is.
            <path
              key={down}
              className="beam"
              d={`M${stem(from) - 0.6} ${top + down + 2}H${to > from ? stem(to) + 0.6 : stem(from) + head * 1.6}`}
            />
          ))}
          {perBeat % 3 === 0 && to - from === perBeat - 1 && (
            <text x={(stem(from) + stem(to)) / 2} y={top - 2} textAnchor="middle">
              {perBeat}
            </text>
          )}
          {Array.from({ length: to - from + 1 }, (_, i) => (
            <g key={i}>
              <path d={`M${stem(from + i)} ${top + 1}V${top + STEM}`} />
              <ellipse
                rx={head}
                ry={head * 0.74}
                transform={`translate(${x(from + i)} ${top + STEM + 1}) rotate(-22)`}
              />
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}
