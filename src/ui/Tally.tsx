import { SETTINGS as S } from '../settings.ts'

/** Three stick marks. They fill in as the same pad does the same thing rep after rep. */
export function Tally({ streak }: { streak: number }) {
  const filled = Math.min(streak, S.habitReps)
  return (
    <svg
      className="tally"
      width={S.habitReps * 26}
      height="44"
      role="img"
      aria-label={`${filled} of ${S.habitReps} reps in a row`}
    >
      {Array.from({ length: S.habitReps }, (_, i) => (
        <path key={i} className={i < filled ? 'on' : ''} d={`M${8 + i * 26} 38L${14 + i * 26} 6`} />
      ))}
    </svg>
  )
}
