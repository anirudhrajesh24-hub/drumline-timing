import type { Session } from '../session.ts'

/** A saved hardware test or ear test. Each kind checks its own data when it's opened. */
export interface SavedCheck {
  id: string
  kind: string
  at: string // ISO date
  simulated: boolean
  data: unknown
}
export interface Everything {
  sessions: Session[]
  checks: SavedCheck[]
}

/**
 * The only door to saved data. The screens never touch the database, so a server could take its
 * place later without changing them.
 */
export interface Store {
  load(): Promise<Everything>
  saveSession(session: Session): Promise<void>
  deleteSession(id: string): Promise<void>
  saveCheck(check: SavedCheck): Promise<void>
  /** Adds everything in one step. If any of it fails, none of it is kept. */
  addAll(data: Everything): Promise<void>
}

const wait = <T>(r: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error ?? new Error('Storage failed'))
  })

function open(name: string): Promise<IDBDatabase> {
  const request = indexedDB.open(name, 1)
  request.onupgradeneeded = () => {
    request.result.createObjectStore('sessions', { keyPath: 'id' })
    request.result.createObjectStore('checks', { keyPath: 'id' })
  }
  return wait(request)
}

export function browserStore(name = 'drumline-timing'): Store {
  let db: Promise<IDBDatabase> | null = null
  const change = async (work: (sessions: IDBObjectStore, checks: IDBObjectStore) => void) => {
    db ??= open(name)
    // A failed open shouldn't be remembered, or saving would stay broken until a reload.
    db.catch(() => (db = null))
    const tx = (await db).transaction(['sessions', 'checks'], 'readwrite')
    await new Promise<void>((resolve, reject) => {
      // Wait for the whole transaction, because "storage full" can arrive after the last request.
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error ?? new Error('Storage failed'))
      work(tx.objectStore('sessions'), tx.objectStore('checks'))
    })
  }
  return {
    async load() {
      db ??= open(name)
      db.catch(() => (db = null))
      const tx = (await db).transaction(['sessions', 'checks'])
      const [sessions, checks] = await Promise.all([
        wait(tx.objectStore('sessions').getAll() as IDBRequest<Session[]>),
        wait(tx.objectStore('checks').getAll() as IDBRequest<SavedCheck[]>),
      ])
      return { sessions: sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt)), checks }
    },
    saveSession: (session) => change((s) => s.put(session)),
    deleteSession: (id) => change((s) => s.delete(id)),
    saveCheck: (check) => change((_, c) => c.put(check)),
    addAll: ({ sessions, checks }) =>
      change((s, c) => {
        sessions.forEach((x) => s.put(x))
        checks.forEach((x) => c.put(x))
      }),
  }
}

export function storageMessage(error: unknown): string {
  const name = error instanceof Error || error instanceof DOMException ? error.name : ''
  if (name === 'QuotaExceededError')
    return 'This browser is out of storage, so that was not saved. Back up your season, then delete old sessions.'
  return 'This browser won’t save data right now. A private window or a school setting can cause that. Export a CSV so you don’t lose this session.'
}
