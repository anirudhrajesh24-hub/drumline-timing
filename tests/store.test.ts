import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { newRep, newSession } from '../src/session.ts'
import { simulate } from '../src/sim/sim.ts'
import { makeBackup, readBackup } from '../src/store/backup.ts'
import { browserStore, storageMessage } from '../src/store/store.ts'
import { DamagedData } from '../src/store/validate.ts'

const setup = { exercise: 'Test', bpm: 120, notesPerBeat: 4, pads: 5 }
const session = () => newSession(setup, true, [newRep(simulate({ notes: 8 }))])
const check = { id: 'c1', kind: 'bleed', at: new Date().toISOString(), simulated: false, data: { a: 1 } }

describe('saving', () => {
  it('saves, replaces, deletes', async () => {
    const store = browserStore('t1')
    const s = session()
    await store.saveSession(s)
    await store.saveSession({ ...s, reps: [...s.reps, newRep([])] })
    await store.saveCheck(check)
    const { sessions, checks } = await store.load()
    expect(sessions.map((x) => x.reps.length)).toEqual([2])
    expect(checks).toEqual([check])
    await store.deleteSession(s.id)
    expect((await browserStore('t1').load()).sessions).toEqual([])
  })
  it('explains a full disk differently from a blocked one', () => {
    expect(storageMessage(new DOMException('', 'QuotaExceededError'))).toContain('out of storage')
    expect(storageMessage(new Error('no'))).toContain('won’t save')
  })
})

describe('backup', () => {
  const data = { sessions: [session(), session()], checks: [check] }
  it('comes back exactly the same', () => expect(readBackup(makeBackup(data))).toEqual(data))
  it('says how much of it is simulated', () => expect(makeBackup(data)).toContain('Simulated: 2 of 3'))
  it('refuses damaged files', () => {
    const good = JSON.parse(makeBackup(data))
    const bad = [
      '',
      '{"half":',
      '[]',
      'null',
      JSON.stringify({ ...good, version: 2 }),
      JSON.stringify({ ...good, sessions: [{ ...good.sessions[0], setup: { ...setup, pads: 9 } }] }),
      JSON.stringify({ ...good, sessions: [{ ...good.sessions[0], startedAt: 'soon' }] }),
      JSON.stringify({ ...good, sessions: [{ ...good.sessions[0], simulated: undefined }] }),
      makeBackup(data).replace(/"pad":1/, '"pad":"1"'),
    ]
    for (const text of bad) expect(() => readBackup(text)).toThrow(DamagedData)
  })
  it('drops fields it does not know', () => {
    const good = JSON.parse(makeBackup(data))
    good.sessions[0].player = 'someone'
    expect(JSON.stringify(readBackup(JSON.stringify(good)))).not.toContain('someone')
  })
})
