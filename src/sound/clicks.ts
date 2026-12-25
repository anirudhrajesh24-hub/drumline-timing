let context: AudioContext | null = null
let noise: AudioBuffer | null = null

/** Browsers only allow sound after a click, so call this from a button handler. */
export function wakeSound() {
  if (typeof AudioContext === 'undefined') return
  context ??= new AudioContext()
  if (context.state !== 'running') void context.resume()
}

function getNoise(ctx: AudioContext): AudioBuffer {
  if (noise) return noise
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return noise
}

/**
 * One short stick-on-rubber click, delayMs from now. Kept very short, because two hits 10 ms apart
 * have to be heard as a flam and not a blur. Pads sit left to right in the speakers.
 */
export function click(pad: number, pads: number, delayMs: number) {
  const ctx = context
  if (!ctx || ctx.state !== 'running') return
  const at = ctx.currentTime + Math.max(0, delayMs) / 1000
  const out = ctx.createStereoPanner()
  out.pan.value = pads > 1 ? ((pad - 1) / (pads - 1)) * 1.4 - 0.7 : 0
  out.connect(ctx.destination)

  const stick = ctx.createBufferSource()
  stick.buffer = getNoise(ctx)
  const tone = ctx.createBiquadFilter()
  tone.type = 'bandpass'
  tone.frequency.value = 1500 + pad * 130 // each pad is slightly different, like real ones
  tone.Q.value = 1.2
  const level = ctx.createGain()
  level.gain.setValueAtTime(0.7, at)
  level.gain.exponentialRampToValueAtTime(0.001, at + 0.035)
  stick.connect(tone).connect(level).connect(out)
  stick.start(at)

  const thud = ctx.createOscillator()
  thud.frequency.value = 210
  const body = ctx.createGain()
  body.gain.setValueAtTime(0.25, at)
  body.gain.exponentialRampToValueAtTime(0.001, at + 0.04)
  thud.connect(body).connect(out)
  thud.start(at)
  thud.stop(at + 0.05)
}
