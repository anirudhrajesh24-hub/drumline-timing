import { WORDS } from '../my-line.ts'
import { CONTROLS, type PresetName, type SimControls } from '../sim/controls.ts'

const NAMES: Record<PresetName, string> = {
  clean: 'Clean',
  pad4Early: 'Pad 4 early',
  fallsApart: 'Falls apart',
  missed: 'Missed hits',
}

interface Props {
  sim: SimControls
  pads: number
  onChange: (sim: SimControls) => void
  disabled: boolean
}

export function SimPanel({ sim, pads, onChange, disabled }: Props) {
  const same = (a: SimControls) => JSON.stringify(a) === JSON.stringify(sim)
  const odd = Math.min(sim.oddPad, pads)
  const side = sim.oddMs === 0 ? 'on time' : `${Math.abs(sim.oddMs)} ms ${sim.oddMs < 0 ? 'early' : 'late'}`
  return (
    <section className="sheet sim-panel" aria-labelledby="sim-title">
      <h2 id="sim-title">Simulated line</h2>
      <p>No sensors needed. Pick how the line plays, then hit Start.</p>
      <fieldset className="choices" disabled={disabled}>
        <legend>Rep</legend>
        {(Object.keys(NAMES) as PresetName[]).map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="preset"
              checked={same(CONTROLS[name])}
              onChange={() => onChange(CONTROLS[name])}
            />
            <span>{NAMES[name]}</span>
          </label>
        ))}
      </fieldset>
      <div className="fields">
        <label className="field slider">
          <span>Messiness: {sim.sdMs} ms</span>
          <input
            type="range"
            min={1}
            max={15}
            disabled={disabled}
            value={sim.sdMs}
            onChange={(e) => onChange({ ...sim, sdMs: Number(e.target.value) })}
          />
          <small className="ends">
            <i>{WORDS.tight}</i>
            <i>{WORDS.messy}</i>
          </small>
        </label>
        <label className="field">
          <span>Move one pad</span>
          <select
            disabled={disabled}
            value={odd}
            onChange={(e) => onChange({ ...sim, oddPad: Number(e.target.value) })}
          >
            {Array.from({ length: pads }, (_, i) => (
              <option key={i} value={i + 1}>
                Pad {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label className="field slider">
          <span>
            Pad {odd} plays {side}
          </span>
          <input
            type="range"
            min={-30}
            max={30}
            disabled={disabled}
            value={sim.oddMs}
            onChange={(e) => onChange({ ...sim, oddMs: Number(e.target.value) })}
          />
          <small className="ends">
            <i>early</i>
            <i>late</i>
          </small>
        </label>
      </div>
    </section>
  )
}
