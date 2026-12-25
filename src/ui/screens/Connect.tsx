import { useState } from 'react'
import { importCsv } from '../../library.ts'
import { FileButton } from '../FileButton.tsx'
import { go } from '../route.ts'
import { Strip } from '../Strip.tsx'

export function Connect() {
  const [message, setMessage] = useState<string | null>(null)
  const open = async (file: File) => {
    const problem = await importCsv(file)
    setMessage(problem)
    if (!problem) go('results')
  }
  return (
    <main>
      <Strip simulated={false}>Where the hits come from</Strip>
      <h1 className="page-title">Connect</h1>
      <section className="sheet stack">
        <div className="way-in">
          <h2>Simulator</h2>
          <p>A made-up line, for trying things out. Everything it makes is marked Simulated.</p>
          <button onClick={() => go('record')}>Use the simulator</button>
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
