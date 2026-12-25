import type { RepResult } from '../stats/read-rep.ts'

const signed = (x: number) => `${x > 0 ? '+' : ''}${x.toFixed(1)}`

/** The same numbers as the charts, for anyone who can't use the drawing. */
export function PadTable({ result }: { result: RepResult }) {
  if (!result.pads.length) return null
  return (
    <details className="numbers">
      <summary>Show the numbers</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Pad</th>
            <th scope="col">Average, ms</th>
            <th scope="col">95% interval</th>
            <th scope="col">Steadiness</th>
          </tr>
        </thead>
        <tbody>
          {result.pads.map((p) => (
            <tr key={p.pad}>
              <th scope="row">Pad {p.pad}</th>
              <td>{signed(p.average)}</td>
              <td>
                {signed(p.ci95.low)} to {signed(p.ci95.high)}
              </td>
              <td>{p.steadiness?.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Minus is early, plus is late. A lower steadiness number means that pad repeats itself more closely.
      </p>
    </details>
  )
}
