import type { ReactNode } from 'react'

export const SimTag = () => <span className="simulated">Simulated</span>

/** The line under the header: what you're looking at, and whether it's made up. */
export function Strip({ simulated, children }: { simulated: boolean; children: ReactNode }) {
  return (
    <div className="now">
      <p>{children}</p>
      {simulated && <SimTag />}
    </div>
  )
}
