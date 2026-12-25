import { EXERCISES } from '../my-line.ts'
import { BEAT_NAMES, changeBeat, type Setup } from '../session.ts'
import { isFast } from '../stats/read-rep.ts'
import { NumberField } from './NumberField.tsx'

const OTHER = 'other'
interface Props {
  setup: Setup
  onChange: (setup: Setup) => void
  disabled: boolean
  lockPads?: boolean // the Arduino knows how many pads it has
}

export function SetupForm({ setup, onChange, disabled, lockPads }: Props) {
  const known = EXERCISES.find((e) => e.name === setup.exercise)
  const pick = (name: string) => {
    const e = EXERCISES.find((x) => x.name === name)
    onChange(
      e
        ? { ...setup, exercise: e.name, bpm: e.bpm, notesPerBeat: e.notesPerBeat }
        : { ...setup, exercise: 'My exercise' },
    )
  }
  return (
    <div className="fields">
      <label className="field">
        <span>Exercise</span>
        <select disabled={disabled} value={known ? known.name : OTHER} onChange={(e) => pick(e.target.value)}>
          {EXERCISES.map((e) => (
            <option key={e.name}>{e.name}</option>
          ))}
          <option value={OTHER}>Something else</option>
        </select>
      </label>
      {!known && (
        <label className="field">
          <span>Exercise name</span>
          <input
            type="text"
            maxLength={40}
            disabled={disabled}
            value={setup.exercise}
            onChange={(e) => onChange({ ...setup, exercise: e.target.value })}
          />
          <small>The exercise, not a person</small>
        </label>
      )}
      <NumberField
        label="Tempo"
        min={40}
        max={240}
        value={setup.bpm}
        disabled={disabled}
        onChange={(bpm) => onChange({ ...setup, bpm })}
      />
      <label className="field">
        <span>Notes per beat</span>
        <select
          disabled={disabled}
          value={setup.notesPerBeat}
          onChange={(e) => onChange(changeBeat(setup, Number(e.target.value)))}
        >
          {Object.entries(BEAT_NAMES).map(([n, name]) => (
            <option key={n} value={n}>
              {n} ({name.toLowerCase()})
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Pads</span>
        <select
          disabled={disabled || lockPads}
          value={setup.pads}
          onChange={(e) => onChange({ ...setup, pads: Number(e.target.value) })}
        >
          {[2, 3, 4, 5, 6].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      {isFast(setup) && <p className="warn">Fast tempo, check the grouping.</p>}
    </div>
  )
}
