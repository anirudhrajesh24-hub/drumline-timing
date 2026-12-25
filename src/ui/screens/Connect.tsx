import { useEffect, useState } from 'react'
import { app, useApp } from '../../app-state.ts'
import { hub, setLevel, useHub } from '../../arduino.ts'
import { importCsv } from '../../library.ts'
import { toSensitivity, toThreshold } from '../../serial/sensitivity.ts'
import { FileButton } from '../FileButton.tsx'
import { HubDrawing } from '../HubDrawing.tsx'
import { PadLine } from '../PadLine.tsx'
import { go } from '../route.ts'
import { Strip } from '../Strip.tsx'

const STATUS = {
  off: 'Not connected',
  opening: 'Opening the port',
  waiting: 'Waiting for the Arduino to start',
  ready: 'Connected',
  lost: 'Unplugged',
}

export function Connect() {
  const { source } = useApp()
  const { status, problem } = useHub()
  const [message, setMessage] = useState<string | null>(null)
  const open = async (file: File) => {
    const said = await importCsv(file)
    setMessage(said)
    if (!said) go('results')
  }
  const useSimulator = () => {
    app.set({ source: 'simulator' })
    go('record')
  }
  return (
    <main>
      <Strip simulated={source === 'simulator'}>Where the hits come from</Strip>
      <h1 className="page-title">Connect</h1>
      <section className="sheet stack">
        <div className="way-in with-drawing">
          <div className="way-in">
            <h2>Arduino</h2>
            {hub.supported ? (
              <>
                <p>Plug it in with USB, hit Connect, then pick it from the list.</p>
                {status === 'off' ? (
                  <button className="primary" onClick={() => void hub.connect()}>
                    Connect
                  </button>
                ) : (
                  <button onClick={() => void hub.disconnect()}>Disconnect</button>
                )}
                <p role="status">
                  <strong>{STATUS[status]}</strong>
                </p>
                {problem && <p className="warn">{problem}</p>}
              </>
            ) : (
              <p className="warn">
                This browser can’t read the Arduino. Use Chrome or Edge on a laptop. If this is a school
                laptop, that setting may be blocked. The simulator and CSV files still work here.
              </p>
            )}
          </div>
          <HubDrawing live={status === 'ready'} />
        </div>
        {status === 'ready' && <TapTest />}
        <div className="way-in">
          <h2>Simulator</h2>
          <p>A made-up line, for trying things out. Everything it makes is marked Simulated.</p>
          <button onClick={useSimulator}>Use the simulator</button>
        </div>
        <div className="way-in">
          <h2>CSV file</h2>
          <p>Open a file this site exported, or a raw log saved from the Arduino.</p>
          <FileButton label="Open a CSV" accept=".csv,.txt" onFile={(f) => void open(f)} />
          <p role="status">
            {message} {message?.includes('skipped') && <a href="#/results">See the results</a>}
          </p>
        </div>
      </section>
    </main>
  )
}

function TapTest() {
  const { pads, thresholds, badLines, scan } = useHub()
  const [peaks, setPeaks] = useState<Record<number, number>>({})
  useEffect(() => hub.onHit((h) => setPeaks((p) => ({ ...p, [h.pad]: h.peak }))), [])
  const wired = Array.from({ length: pads ?? 0 }, (_, i) => i + 1)
  return (
    <div className="way-in">
      <h2>Tap test</h2>
      <p>
        Tap each pad once. Only that pad should light up. If a pad misses soft taps, slide it to the right.
      </p>
      <PadLine pads={wired.length} />
      <div className="fields">
        {wired.map((pad) => (
          <label key={pad} className="field slider">
            <span>Pad {pad} sensitivity</span>
            <input
              type="range"
              min={0}
              max={100}
              value={toSensitivity(thresholds[pad - 1]!)}
              aria-valuetext={`Triggers at ${thresholds[pad - 1]}`}
              onChange={(e) => setLevel(pad, toThreshold(Number(e.target.value)))}
            />
            <small className="ends">
              <i>Triggers at {thresholds[pad - 1]}</i>
              <i>{peaks[pad] ? `Last hit ${peaks[pad]}` : 'No hits yet'}</i>
            </small>
          </label>
        ))}
      </div>
      <div className="controls">
        <button onClick={() => void hub.askScanRate()}>Check scan speed</button>
        <p>
          {scan && `Checks every pad each ${(scan.us / 1000).toFixed(2)} ms. ${scan.dropped} hits dropped. `}
          {badLines > 0 && `${badLines} damaged lines skipped.`}
        </p>
      </div>
    </div>
  )
}
