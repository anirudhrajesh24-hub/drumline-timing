import type { Everything } from './store.ts'
import { DamagedData, list, readCheck, readSession } from './validate.ts'

const FORMAT = 'drumline-timing-backup'

export function makeBackup({ sessions, checks }: Everything): string {
  const fake = [...sessions, ...checks].filter((x) => x.simulated).length
  return JSON.stringify({
    format: FORMAT,
    version: 1,
    note: fake
      ? `Simulated: ${fake} of ${sessions.length + checks.length} entries are made up.`
      : 'All real.',
    sessions,
    checks,
  })
}

export function readBackup(text: string): Everything {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new DamagedData('Not JSON')
  }
  if (data?.format !== FORMAT) throw new DamagedData('Not a backup')
  if (data.version !== 1) throw new DamagedData('Made by a newer version')
  return {
    sessions: list(data.sessions, 'sessions', 10_000).map(readSession),
    checks: list(data.checks, 'tests', 10_000).map(readCheck),
  }
}

export const REMIND_AFTER = 5
const KEY = 'drumline-timing:backed-up'

/** Remembers which sessions are in a backup, so editing or deleting others can't throw off the count. */
export function markBackedUp(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    // Worst case, the reminder shows up again.
  }
}
export function notBackedUp(ids: string[]): number {
  try {
    const done = new Set<unknown>(JSON.parse(localStorage.getItem(KEY) ?? '[]'))
    return ids.filter((id) => !done.has(id)).length
  } catch {
    return ids.length
  }
}
