/** The small part of the Web Serial API this site uses. TypeScript doesn't include it yet. */
export interface SerialPortLike {
  readable: ReadableStream<Uint8Array> | null
  writable: WritableStream<Uint8Array> | null
  open(options: { baudRate: number }): Promise<void>
  close(): Promise<void>
  setSignals?(signals: { dataTerminalReady: boolean }): Promise<void>
}
export interface SerialLike extends EventTarget {
  requestPort(): Promise<SerialPortLike>
}

/** Checks for the feature itself. Browser names change, and a school laptop can switch it off. */
export const browserSerial = (): SerialLike | null =>
  (globalThis.navigator as unknown as { serial?: SerialLike } | undefined)?.serial ?? null
