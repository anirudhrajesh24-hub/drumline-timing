// Runs every check side by side, so the whole thing takes only as long as the slowest one.
import { spawn } from 'node:child_process'

const steps = ['lint', 'typecheck', 'test', 'build']

const run = (step) =>
  new Promise((resolve) => {
    let output = ''
    const child = spawn(process.execPath, ['--run', step])
    child.stdout.on('data', (d) => (output += d))
    child.stderr.on('data', (d) => (output += d))
    child.on('error', (e) => resolve({ step, ok: false, output: String(e) }))
    child.on('close', (code) => resolve({ step, ok: code === 0, output }))
  })

const results = await Promise.all(steps.map(run))
for (const r of results) console.log(`\n=== ${r.step}: ${r.ok ? 'passed' : 'FAILED'} ===\n${r.output.trim()}`)
process.exit(results.every((r) => r.ok) ? 0 : 1)
