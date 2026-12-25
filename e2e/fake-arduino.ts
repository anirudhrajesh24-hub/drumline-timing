import type { Page } from '@playwright/test'

/** Puts a pretend Uno behind the browser's serial API. Drive it with window.uno from a test. */
export async function fakeArduino(page: Page) {
  await page.addInitScript(() => {
    const serial = new EventTarget() as EventTarget & { requestPort?: () => Promise<unknown> }
    const makePort = () => {
      let out: ReadableStreamDefaultController<Uint8Array>
      const port = {
        readable: null as ReadableStream | null,
        writable: null as WritableStream | null,
        async open() {
          port.readable = new ReadableStream({ start: (c) => void (out = c) })
          port.writable = new WritableStream({
            write: (b) => void uno.sent.push(new TextDecoder().decode(b as Uint8Array).trim()),
          })
          setTimeout(() => uno.say('# ready pads=5\n'), 30)
        },
        async close() {},
      }
      uno.say = (text) => out.enqueue(new TextEncoder().encode(text))
      uno.unplug = () => {
        port.readable = null
        out.error(new DOMException('gone', 'NetworkError'))
      }
      return port
    }
    const uno = {
      sent: [] as string[],
      say: (() => {}) as (text: string) => void,
      unplug: () => {},
      plugIn: () => void serial.dispatchEvent(Object.assign(new Event('connect'), { port: makePort() })),
      /** Plays notes 125 ms apart with one pad early, all sent at once. */
      play: (notes: number, earlyPad: number) => {
        for (let n = 0; n < notes; n++)
          for (let p = 1; p <= 5; p++) {
            const wobble = ((n * 7 + p * 3) % 5) * 400
            uno.say(`${p},${2_000_000 + n * 125_000 + wobble - (p === earlyPad ? 20_000 : 0)},400\n`)
          }
      },
    }
    serial.requestPort = async () => makePort()
    Object.defineProperty(navigator, 'serial', { value: serial, configurable: true })
    Object.assign(window, { uno })
  })
}

export interface Uno {
  sent: string[]
  say(text: string): void
  unplug(): void
  plugIn(): void
  play(notes: number, earlyPad: number): void
}
