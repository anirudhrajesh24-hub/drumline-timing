import { createParser, type Hit } from '../serial/protocol.ts'
import type { Session, Setup } from '../session.ts'
import { toLine } from '../sim/sim.ts'
import { DamagedData, readSetup } from './validate.ts'

/** The Arduino's own format, with the setup in # lines, so a raw log and an export both import. */
export function toCsv({ setup, simulated, reps }: Session): string {
  return [
    simulated ? '# SIMULATED DATA. No real pads were hit.' : '# Drumline timing data',
    `# simulated=${simulated ? 'yes' : 'no'}`,
    `# exercise=${setup.exercise}`,
    `# bpm=${setup.bpm}`,
    `# notes_per_beat=${setup.notesPerBeat}`,
    `# pads=${setup.pads}`,
    '# columns: pad,time_in_microseconds,peak',
    ...reps.flatMap((r, i) => [`# rep=${i + 1}`, ...r.hits.map(toLine)]),
    '',
  ].join('\n')
}

export interface Imported {
  setup: Setup
  simulated: boolean
  reps: Hit[][]
  badLines: number
}

/** fallback fills in for a raw log, which has hits but no setup. */
export function fromCsv(text: string, fallback: Setup): Imported {
  const facts = new Map<string, string>()
  const reps: Hit[][] = []
  let hits: Hit[] = []
  let parser = createParser()
  let badLines = 0
  const endRep = () => {
    badLines += parser.badLines
    if (hits.length) reps.push(hits)
    hits = []
    parser = createParser() // each rep has its own running clock
  }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^\uFEFF/, '').replace(/,+\s*$/, '') // spreadsheets add a mark at the start, commas at the end
    const fact = /^#\s*(\w+)=(.*)$/.exec(line)
    if (fact?.[1] === 'rep') endRep()
    else if (fact) facts.set(fact[1]!, fact[2]!.trim())
    const hit = parser.parse(line)
    if (hit) hits.push(hit)
  }
  endRep()
  if (!reps.length) throw new DamagedData('No hits')

  const highest = reps.flat().reduce((m, h) => Math.max(m, h.pad), 2)
  const number = (key: string, otherwise: number) => (facts.has(key) ? Number(facts.get(key)) : otherwise)
  const setup = readSetup({
    exercise: facts.get('exercise') || fallback.exercise,
    bpm: number('bpm', fallback.bpm),
    notesPerBeat: number('notes_per_beat', fallback.notesPerBeat),
    pads: Math.max(highest, number('pads', highest)),
  })
  return { setup, simulated: facts.get('simulated') === 'yes', reps, badLines }
}
