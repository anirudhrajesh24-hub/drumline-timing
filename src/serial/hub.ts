import { createParser, type Hit } from './protocol.ts'
import type { SerialLike, SerialPortLike } from './web-serial.ts'

export interface HubState {
  status: 'off' | 'opening' | 'waiting' | 'ready' | 'lost'
  problem: string | null
  pads: number | null // how many pads the Arduino program says are wired
  badLines: number
  thresholds: number[] // for pads 1 to 6
  scan: { us: number; dropped: number } | null
  starts: number // goes up each time the Arduino starts, because its clock starts over too
}

export const DEFAULT_THRESHOLD = 60 // the same starting value as the Arduino program
const READY_WAIT_MS = 6000 // an Uno takes about 2 seconds to restart
const SEND_WAIT_MS = 120 // a slider moves in dozens of tiny steps, so only send where it stops

export function createHub(serial: SerialLike | null, savedThresholds?: number[]) {
  let state: HubState = {
    status: 'off',
    problem: null,
    pads: null,
    badLines: 0,
    thresholds: savedThresholds ?? Array<number>(6).fill(DEFAULT_THRESHOLD),
    scan: null,
    starts: 0,
  }
  const listeners = new Set<() => void>()
  const hitListeners = new Set<(h: Hit) => void>()
  const set = (change: Partial<HubState>) => {
    state = { ...state, ...change }
    listeners.forEach((l) => l())
  }

  let port: SerialPortLike | null = null
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null
  let closing = false
  let parser = createParser()
  let sending: Promise<void> = Promise.resolve()
  const timers = new Map<number, ReturnType<typeof setTimeout>>()

  /** Sends one at a time, because a port only allows one writer. */
  function send(command: string) {
    sending = sending.then(async () => {
      const writer = port?.writable?.getWriter()
      if (!writer) return
      try {
        await writer.write(new TextEncoder().encode(command + '\n'))
      } catch {
        // The cable came out. The reading side notices and reports it.
      } finally {
        writer.releaseLock()
      }
    })
    return sending
  }

  function onLine(line: string) {
    const ready = /^# ready pads=([1-6])/.exec(line)
    if (ready) {
      parser = createParser()
      const starts = state.starts + 1
      set({ status: 'ready', problem: null, pads: Number(ready[1]), badLines: 0, scan: null, starts })
      // The Arduino forgets its settings whenever it restarts.
      state.thresholds.slice(0, state.pads!).forEach((t, i) => {
        if (t !== DEFAULT_THRESHOLD) void send(`T${i + 1}:${t}`)
      })
      return
    }
    const scan = /^# scan_us=(\d+) dropped=(\d+)/.exec(line)
    if (scan) set({ scan: { us: Number(scan[1]), dropped: Number(scan[2]) } })
    if (state.status !== 'ready') return // half a line from before the restart
    const hit = parser.parse(line)
    if (hit) hitListeners.forEach((l) => l(hit))
    else if (parser.badLines !== state.badLines) set({ badLines: parser.badLines })
  }

  async function read(from: SerialPortLike) {
    const decoder = new TextDecoder()
    let rest = ''
    // An error like a garbled byte ends the reader but not the port, so keep opening new readers.
    while (from.readable && !closing) {
      reader = from.readable.getReader()
      try {
        for (;;) {
          const { value, done } = await reader.read()
          if (done) return
          const lines = (rest + decoder.decode(value, { stream: true })).split('\n')
          rest = lines.pop()!
          lines.forEach((l) => onLine(l.trim()))
        }
      } catch {
        rest = ''
      } finally {
        reader.releaseLock()
        reader = null
      }
    }
  }

  async function open(next: SerialPortLike) {
    port = next
    closing = false
    set({ status: 'opening', problem: null })
    try {
      await next.open({ baudRate: 115200 })
    } catch {
      port = null
      set({
        status: 'off',
        problem: 'Couldn’t open that port. Close the Arduino program’s Serial Monitor, then try again.',
      })
      return
    }
    set({ status: 'waiting' })
    const slow = setTimeout(() => {
      if (state.status === 'waiting')
        set({
          problem: 'Nothing from the Arduino yet. Check that the drumline_timing program is loaded on it.',
        })
    }, READY_WAIT_MS)
    // Dropping this line and raising it again restarts an Uno, so its clock starts fresh.
    try {
      await next.setSignals?.({ dataTerminalReady: false })
      await next.setSignals?.({ dataTerminalReady: true })
    } catch {
      // Some boards don't have the line. Opening the port already restarted them.
    }
    await read(next)
    clearTimeout(slow)
    port = null
    await next.close().catch(() => {}) // already closed if the cable was pulled
    set(
      closing
        ? { status: 'off', problem: null }
        : {
            status: 'lost',
            problem: 'The Arduino came unplugged. Plug it back in and it will reconnect by itself.',
          },
    )
  }

  serial?.addEventListener('connect', (e) => {
    // Only after losing one. Otherwise plugging in would open a port nobody asked for.
    if (state.status === 'lost')
      void open((e as Event & { port?: SerialPortLike }).port ?? (e.target as never))
  })

  return {
    supported: serial !== null,
    get: () => state,
    listen: (l: () => void) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    onHit: (l: (h: Hit) => void) => {
      hitListeners.add(l)
      return () => void hitListeners.delete(l)
    },
    /** Must be called from a button, or the browser won't show its list of ports. */
    async connect() {
      if (!serial || port) return
      let chosen
      try {
        chosen = await serial.requestPort()
      } catch (error) {
        // NotFoundError only means the list was closed without picking anything.
        const blocked = error instanceof Error && error.name === 'SecurityError'
        set({ problem: blocked ? 'This laptop’s settings block USB devices in the browser.' : null })
        return
      }
      await open(chosen)
    },
    async disconnect() {
      closing = true
      await reader?.cancel().catch(() => {})
      if (state.status === 'lost') set({ status: 'off', problem: null })
    },
    setThreshold(pad: number, value: number) {
      set({ thresholds: state.thresholds.map((t, i) => (i === pad - 1 ? value : t)) })
      clearTimeout(timers.get(pad))
      timers.set(
        pad,
        setTimeout(() => void send(`T${pad}:${value}`), SEND_WAIT_MS),
      )
    },
    askScanRate: () => send('R'),
  }
}
