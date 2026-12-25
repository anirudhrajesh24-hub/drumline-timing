import { app } from './app-state.ts'
import { makeBackup, markBackedUp, readBackup } from './store/backup.ts'
import { fromCsv, toCsv } from './store/csv.ts'
import { browserStore, storageMessage } from './store/store.ts'
import { DamagedData } from './store/validate.ts'
import { newId, newRep, type Session } from './session.ts'

const store = browserStore()

/** Runs a save or load, and turns any failure into a sentence on the screen. */
async function guard(work: () => Promise<void>): Promise<boolean> {
  try {
    await work()
    app.set({ problem: null })
    return true
  } catch (error) {
    app.set({ problem: storageMessage(error) })
    return false
  }
}
const refresh = async () => app.set({ saved: await store.load() })

export const loadLibrary = () => guard(refresh)

export async function saveCurrent() {
  const { session } = app.get()
  // The sample gets a real id, so saving it twice makes one session and not two samples.
  const own: Session = session.id === 'sample' ? { ...session, id: newId() } : session
  const ok = await guard(async () => {
    await store.saveSession(own)
    await refresh()
  })
  if (!ok) return
  app.set({ session: own })
  // Asks the browser not to clear this data when space runs low. It may say no, so backups still matter.
  void navigator.storage?.persist?.()
}
export const isSaved = (session: Session, saved: Session[]) => saved.some((s) => s.id === session.id)

/** Once a session is saved, every new rep in it saves by itself. */
export async function keepSaved() {
  const { session, saved } = app.get()
  if (isSaved(session, saved.sessions)) await saveCurrent()
}

export const removeSession = (id: string) =>
  guard(async () => {
    await store.deleteSession(id)
    await refresh()
  })

function download(name: string, text: string, type: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
const today = () => new Date().toLocaleDateString('en-CA') // 2027-01-14, in local time

export function backUp() {
  const { saved } = app.get()
  download(`drumline-timing-backup-${today()}.json`, makeBackup(saved), 'application/json')
  markBackedUp(saved.sessions.map((s) => s.id))
}

/** Returns a sentence for the screen. Nothing already saved is removed. */
export async function restore(file: File): Promise<string> {
  let data
  try {
    data = readBackup(await file.text())
  } catch (error) {
    if (!(error instanceof DamagedData)) throw error
    return 'That file is damaged or isn’t a season backup. Nothing was changed.'
  }
  const ok = await guard(async () => {
    await store.addAll(data)
    await refresh()
  })
  const n = data.sessions.length
  return ok ? `Restored ${n} ${n === 1 ? 'session' : 'sessions'}.` : 'Nothing was restored.'
}

export function exportCsv(session: Session) {
  const tag = session.simulated ? 'SIMULATED-' : ''
  download(`${tag}drumline-timing-${today()}.csv`, toCsv(session), 'text/csv')
}

/** Opens a CSV as a new session. Returns a sentence only when something needs saying. */
export async function importCsv(file: File): Promise<string | null> {
  try {
    const { setup, simulated, reps, badLines } = fromCsv(await file.text(), app.get().setup)
    const session = {
      id: newId(),
      startedAt: new Date().toISOString(),
      simulated,
      setup,
      reps: reps.map(newRep),
    }
    app.set({ session, index: 0, setup })
    return badLines ? `${badLines} damaged ${badLines === 1 ? 'line was' : 'lines were'} skipped.` : null
  } catch (error) {
    if (!(error instanceof DamagedData)) throw error
    return 'That file has no hits this site can read. It needs lines like 4,18234512,611.'
  }
}

/** Pass the same id again to update a test that's still going. */
export function saveCheck(
  kind: string,
  simulated: boolean,
  data: unknown,
  id: string = newId(),
): Promise<boolean> {
  return guard(async () => {
    await store.saveCheck({ id, kind, at: new Date().toISOString(), simulated, data })
    await refresh()
  })
}
