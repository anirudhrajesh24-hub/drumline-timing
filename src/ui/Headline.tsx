import type { ReactNode } from 'react'
import type { Said } from '../stats/say.ts'

/** The one big number and the one thing to fix. Shared by Results and the band room view. */
export function Headline({ gap, said, children }: { gap: number | null; said: Said; children?: ReactNode }) {
  return (
    <section className="headline">
      <div className="gap">
        <p className="gap-name">Section gap</p>
        <p className="gap-number">
          {gap === null ? '--' : Math.round(gap)}
          <span>ms</span>
        </p>
        <p className="gap-meaning">First pad to last pad on a typical note</p>
      </div>
      <div className="finding">
        <h1>{said.headline}</h1>
        <p>{said.detail}</p>
        {children}
      </div>
    </section>
  )
}
