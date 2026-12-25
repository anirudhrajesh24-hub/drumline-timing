import type { Take } from './useTake.ts'

export function TakeButton({ take, label = 'Start' }: { take: Take; label?: string }) {
  return (
    <div className="controls take">
      <button
        className={take.recording ? 'huge stop' : 'huge primary'}
        disabled={!take.recording && !take.canStart}
        onClick={take.recording ? take.stop : take.start}
      >
        {take.recording ? 'Stop' : label}
      </button>
      <p className="count" role="status">
        {take.recording ? `${take.count} hits` : take.message}
        {!take.canStart && !take.message && 'Waiting for the Arduino. See the Connect screen.'}
      </p>
    </div>
  )
}
