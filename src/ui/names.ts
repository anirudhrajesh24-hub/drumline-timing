import type { Session } from '../session.ts'

export const dateName = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

export const setupName = ({ setup, simulated }: Pick<Session, 'setup' | 'simulated'>) =>
  `${setup.exercise} at ${setup.bpm}, ${setup.pads} pads${simulated ? ' (simulated)' : ''}`

export const oneDecimal = (x: number | null) => (x === null ? '--' : x.toFixed(1))
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
