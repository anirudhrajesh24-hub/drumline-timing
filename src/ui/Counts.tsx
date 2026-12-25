import type { RepResult } from '../stats/read-rep.ts'

/** Always shown, even when they're all zero. A tight number means less if half the hits are missing. */
export function Counts({ result }: { result: RepResult }) {
  const items = [
    ['Notes', result.notes.length],
    ['Missed hits', result.missed],
    ['Extra hits', result.extras],
    ['Strays', result.strays],
  ] as const
  return (
    <dl className="counts">
      {items.map(([name, n]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{n}</dd>
        </div>
      ))}
    </dl>
  )
}
