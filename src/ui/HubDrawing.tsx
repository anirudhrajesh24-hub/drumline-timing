const PADS = [1, 2, 3, 4, 5]

/** The real layout: one wire from each pad to its own pin, then one USB cable to the laptop. */
export function HubDrawing({ live }: { live: boolean }) {
  return (
    <svg
      className={live ? 'hub live' : 'hub'}
      viewBox="0 0 520 262"
      role="img"
      aria-label="Five pads wired to one Arduino, which plugs into the laptop"
    >
      {PADS.map((n, i) => {
        const x = 30 + i * 62
        const pin = 128 + i * 13
        return (
          <g key={n}>
            <path className="wire" d={`M${x} 50V${84 + Math.abs(i - 2) * 12}H${pin}V150`} />
            <path className="base" d={`M${x - 11} 2h22l15 15v22l-15 15h-22l-15-15v-22z`} />
            <circle className="rubber" cx={x} cy="28" r="21" />
            <text className="number" x={x} y="34">
              {n}
            </text>
          </g>
        )
      })}
      <rect className="board" x="62" y="146" width="152" height="100" rx="4" />
      <rect className="pins" x="118" y="150" width="78" height="11" />
      <text className="on-board" x="118" y="177">
        A0 to A4
      </text>
      <text className="on-board" x="74" y="236">
        Arduino Uno
      </text>
      <rect className="chip" x="118" y="190" width="80" height="18" />
      <rect className="port" x="50" y="180" width="34" height="28" />
      <path className="cable" d="M50 194H32Q18 194 18 208V242Q18 256 32 256H330Q346 256 346 240V222" />
      <text x="234" y="246">
        USB
      </text>
      <path className="laptop" d="M318 128H478V212H318ZM300 212H496L502 222H294Z" />
      <text x="370" y="176">
        laptop
      </text>
    </svg>
  )
}
