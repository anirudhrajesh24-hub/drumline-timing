import { describe, expect, it, vi } from 'vitest'
import { createHub } from '../src/serial/hub.ts'
import type { Hit } from '../src/serial/protocol.ts'
import { toSensitivity, toThreshold } from '../src/serial/sensitivity.ts'
import { FakePort, FakeSerial } from './fake-port.ts'

const settle = () => new Promise((r) => setTimeout(r, 5))
async function connected(saved?: number[]) {
  const port = new FakePort()
  const serial = new FakeSerial(port)
  const hub = createHub(serial, saved)
  const hits: Hit[] = []
  hub.onHit((h) => hits.push(h))
  void hub.connect()
  await settle()
  return { port, serial, hub, hits }
}

describe('Arduino connection', () => {
  it('waits for ready, then passes hits on', async () => {
    const { port, hub, hits } = await connected()
    expect(hub.get().status).toBe('waiting')
    port.say('712,300\n1,500,300\n') // left over from before the restart
    port.say('# ready pads=5\r\n4,1823')
    await settle()
    expect(hub.get()).toMatchObject({ status: 'ready', pads: 5, badLines: 0 })
    port.say('4512,611\n2,18235000,400\n')
    await settle()
    expect(hits.map((h) => [h.pad, h.timeMs])).toEqual([
      [4, 18234.512],
      [2, 18235],
    ])
  })
  it('keeps going after a garbled byte', async () => {
    const { port, hub, hits } = await connected()
    port.say('# ready pads=2\n')
    await settle()
    port.glitch()
    await settle()
    port.say('1,1000,300\n')
    await settle()
    expect(hub.get().status).toBe('ready')
    expect(hits.length).toBe(1)
  })
  it('notices an unplugged cable, then reconnects by itself', async () => {
    const { port, serial, hub, hits } = await connected()
    port.say('# ready pads=5\n1,4000000000,300\n')
    await settle()
    port.unplug()
    await settle()
    expect(hub.get()).toMatchObject({ status: 'lost', problem: expect.stringContaining('unplugged') })
    const again = new FakePort()
    serial.plugIn(again)
    await settle()
    again.say('# ready pads=5\n1,1000,300\n')
    await settle()
    expect(hub.get()).toMatchObject({ status: 'ready', problem: null, starts: 2 })
    expect(hits.at(-1)!.timeMs).toBe(1) // the clock started over, and that's not a wraparound
  })
  it('ignores a plugged in board nobody asked for', async () => {
    const serial = new FakeSerial(new FakePort())
    const hub = createHub(serial)
    serial.plugIn(new FakePort())
    await settle()
    expect(hub.get().status).toBe('off')
  })
  it('disconnects cleanly', async () => {
    const { port, hub } = await connected()
    await hub.disconnect()
    await settle()
    expect(hub.get()).toMatchObject({ status: 'off', problem: null })
    expect(port.isOpen).toBe(false)
  })
  it('sends only where a slider stops, and sends saved levels again after a restart', async () => {
    const { port, hub } = await connected([60, 80, 60, 60, 60, 60])
    port.say('# ready pads=5\n')
    await settle()
    expect(port.sent).toEqual(['T2:80\n'])
    hub.setThreshold(3, 90)
    hub.setThreshold(3, 95)
    await vi.waitFor(() => expect(port.sent).toEqual(['T2:80\n', 'T3:95\n']))
  })
  it('reads the scan report', async () => {
    const { port, hub } = await connected()
    port.say('# ready pads=5\n')
    await hub.askScanRate()
    port.say('# scan_us=331 dropped=0\n')
    await settle()
    expect(hub.get().scan).toEqual({ us: 331, dropped: 0 })
  })
  it('explains a busy port, a blocked laptop, or no choice', async () => {
    const busy = new FakePort()
    busy.failToOpen = true
    const hub = createHub(new FakeSerial(busy))
    await hub.connect()
    expect(hub.get().problem).toContain('Serial Monitor')
    const blocked = createHub(new FakeSerial(new DOMException('', 'SecurityError')))
    await blocked.connect()
    expect(blocked.get().problem).toContain('settings block')
    const cancelled = createHub(new FakeSerial(new DOMException('', 'NotFoundError')))
    await cancelled.connect()
    expect(cancelled.get()).toMatchObject({ status: 'off', problem: null })
    expect(createHub(null).supported).toBe(false)
  })
})

it('sensitivity covers the range the Arduino accepts', () => {
  expect([toThreshold(100), toThreshold(0)]).toEqual([20, 1000])
  for (const t of [20, 60, 200, 1000])
    expect(Math.abs(toThreshold(toSensitivity(t)) - t) / t).toBeLessThan(0.03)
})
