import type { ReactNode } from 'react'

export const SimTag = () => <span className="simulated">Simulated</span>

interface Props {
  simulated: boolean
  children: ReactNode
}

/** What screen or rep you're looking at, plus whether it's made up. */
export const Title = ({ simulated, children }: Props) => (
  <div className="title">
    {children}
    {simulated && <SimTag />}
  </div>
)
