const PADS = [1, 2, 3, 4, 5]

/** The real layout: one wire pair from each pad to its own analog pin, then one USB cable out. */
export function HubDrawing({ live }: { live: boolean }) {
  return (
    <svg
      className={live ? 'hub live' : 'hub'}
      viewBox="0 0 620 250"
      role="img"
      aria-label="Five pads wired to one Arduino, which plugs into the laptop"
    >
      {PADS.map((n, i) => {
        const x = 50 + i * 82
        const pin = 176 + i * 17
        return (
          <g key={n}>
            <path className="wire" d={`M${x} 66V${104 + Math.abs(i - 2) * 9}H${pin}V158`} />
            <path
              className="base"
              d={`M${x - 17}-1h34l12 12v34l-12 12h-34l-12-12v-34z`}
              transform="translate(0 6)"
            />
            <circle className="rubber" cx={x} cy="34" r="22" />
            <text className="number small" x={x} y="42">
              {n}
            </text>
          </g>
        )
      })}
      <path className="board" d="M108 158H288L300 170V222L288 234H108Z" />
      <rect className="chip" x="196" y="190" width="78" height="22" />
      <rect className="port" x="92" y="184" width="34" height="28" />
      <path className="pins" d={PADS.map((_, i) => `M${176 + i * 17} 158V170`).join('')} />
      <text className="word" x="120" y="180">
        A0 to A4
      </text>
      <path className="cable" d="M92 198H58Q30 198 30 222V228Q30 244 60 244H400Q440 244 440 214V206" />
      <path className="laptop" d="M392 116H560V200H392ZM372 206H580L590 218H362Z" />
      <path
        className="wave"
        d="M410 176V160M426 176V150M442 176V164M458 176V146M474 176V156M490 176V166M506 176V152M522 176V160M538 176V168"
      />
    </svg>
  )
}
