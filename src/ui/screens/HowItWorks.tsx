import type { ReactNode } from 'react'
import { PHOTO, WHY } from '../../my-line.ts'
import { SETTINGS as S } from '../../settings.ts'
import { HubDrawing } from '../HubDrawing.tsx'
import { Strip } from '../Strip.tsx'

const Term = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="term">
    <h3>{name}</h3>
    <div>{children}</div>
  </div>
)

export function HowItWorks() {
  return (
    <main>
      <Strip simulated={false}>Every number, in plain words</Strip>
      <h1 className="page-title">How it works</h1>
      <section className="sheet stack">
        <div className="with-drawing">
          <p className="lead">
            A sensor sits under each pad. They all run to one Arduino, so every hit gets its time from the
            same clock. This page turns those times into notes, then measures the line against itself. There’s
            no click track to be early or late to. There’s only each other.
          </p>
          <HubDrawing live={false} />
        </div>

        <h2>The numbers</h2>
        <Term name="Note grouping">
          <p>
            Hits that land close together are one note. A new note starts when a hit comes more than 0.4 of a
            note after the last hit, or 0.8 of a note after the first one. Sixteenths at 120 are 125 ms apart,
            so that’s 50 ms and 100 ms.
          </p>
        </Term>
        <Term name="Section gap">
          <p>
            The time from the first pad to the last pad on one note. The big number is the middle note of the
            rep, so one bad note can’t wreck it. More players naturally make a bigger gap, so only compare
            reps with the same number of pads.
          </p>
        </Term>
        <Term name="Early or late">
          <p>
            Each pad’s time minus the middle time of the <em>other</em> pads. Say pads 1, 2, 3 and 5 hit at 0,
            2, −1 and 1 ms, and pad 4 hits at −18. The middle of the others is 0.5, so pad 4 is 18.5 ms early.
            Leaving a pad out of its own comparison keeps it from hiding its own mistake.
          </p>
        </Term>
        <Term name="Steadiness">
          <p>
            How much a pad’s early or late moves around. A pad can be very steady and still always early.
            That’s good news, because it’s one habit to fix.
          </p>
        </Term>
        <Term name="Intervals">
          <p>
            We replay the rep’s notes in a random mix {S.resamples.toLocaleString()} times and watch how much
            the average moves. The notes are picked {S.blockNotes} at a time, because mistakes come in
            streaks. The charts show where 95% of those averages land. Naming a pad takes 99%.
          </p>
        </Term>
        <Term name="Falls apart late">
          <p>
            The last quarter has to be at least {S.nameGapMs} ms wider than the first half, and {S.lateRatio}{' '}
            times as wide, and the difference has to hold up in the random mixes too.
          </p>
        </Term>
        <Term name="The one finding">
          <p>
            It checks four things in order and stops at the first one it finds: too many missed hits, one pad
            clearly off, falling apart late, or nothing. You get one thing to fix.
          </p>
        </Term>
        <Term name="Habits">
          <p>
            One rep isn’t proof. It takes the same pad, off the same way by {S.nameGapMs} ms or more,{' '}
            {S.habitReps} reps in a row before we say “consistently.”
          </p>
        </Term>
        <Term name="Smallest real change">
          <p>
            Your gap moves around from rep to rep even when nothing changed. This is how far it has to drop to
            beat that. Anything less is “within normal variation.” Until there are enough reps, it’s an early
            estimate.
          </p>
        </Term>
        <Term name="Missed, extra, stray">
          <p>
            Missed: a pad had no hit on a note. Extra: a pad hit twice on one note. Stray: a lone hit that no
            one else played with.
          </p>
        </Term>

        <h2>The limits</h2>
        <ul className="limits">
          <li>Unison single strokes only. No flams, rolls or split parts.</li>
          <li>With 2 pads it can show the difference, but not which one is off.</li>
          <li>Long streaks of mistakes can fool one rep. That’s why the habit check takes {S.habitReps}.</li>
          <li>When notes are under {S.fastNoteMs} ms apart, hits can land in the wrong note.</li>
          <li>
            The {S.nameGapMs} ms and {S.lateRatio} times cutoffs are starting choices, not proven facts.
          </li>
          <li>It measures timing. It can’t hear sound quality, heights or dynamics.</li>
        </ul>

        <h2>Privacy</h2>
        <p>
          Players are Pad 1 to Pad 6 and never ranked. There are no names, recordings or accounts. Everything
          stays in this browser unless you export it or share a link.
        </p>

        <h2 id="about">Why I made this</h2>
        {WHY ? <p className="lead">{WHY}</p> : <p className="blank">To be written.</p>}
        {PHOTO ? (
          <img className="photo" src={PHOTO} alt="Our practice pads with the sensors under them" />
        ) : (
          <p className="blank photo">A photo of our real pads goes here.</p>
        )}
      </section>
    </main>
  )
}
