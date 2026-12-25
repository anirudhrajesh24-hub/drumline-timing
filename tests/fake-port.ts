import type { SerialLike, SerialPortLike } from '../src/serial/web-serial.ts'

/** Stands in for an Uno on a USB cable. */
export class FakePort implements SerialPortLike {
  readable: ReadableStream<Uint8Array> | null = null
  writable: WritableStream<Uint8Array> | null = null
  sent: string[] = []
  isOpen = false
  failToOpen = false
  private out!: ReadableStreamDefaultController<Uint8Array>

  async open() {
    if (this.failToOpen) throw new DOMException('busy', 'NetworkError')
    this.isOpen = true
    this.newStream()
    this.writable = new WritableStream({ write: (b) => void this.sent.push(new TextDecoder().decode(b)) })
  }
  async close() {
    this.isOpen = false
  }
  private newStream() {
    this.readable = new ReadableStream({ start: (c) => void (this.out = c) })
  }
  say(text: string) {
    this.out.enqueue(new TextEncoder().encode(text))
  }
  /** A garbled byte: the reader fails, but the port is still there. */
  glitch() {
    const old = this.out
    this.newStream()
    old.error(new DOMException('framing', 'FramingError'))
  }
  unplug() {
    const old = this.out
    this.readable = null
    old.error(new DOMException('gone', 'NetworkError'))
  }
}

export class FakeSerial extends EventTarget implements SerialLike {
  pick: SerialPortLike | Error
  constructor(pick: SerialPortLike | Error) {
    super()
    this.pick = pick
  }
  async requestPort() {
    if (this.pick instanceof Error) throw this.pick
    return this.pick
  }
  plugIn(port: SerialPortLike) {
    this.dispatchEvent(Object.assign(new Event('connect'), { port }))
  }
}
