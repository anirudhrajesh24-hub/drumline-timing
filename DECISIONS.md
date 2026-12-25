# Decisions

Choices made along the way, with the reason for each.

## Setup

- **Node 26 in `.nvmrc`.** It is the current long-term support release. Node 24 also works.
- **TypeScript 6.0, not 7.** The ESLint plugin for TypeScript only supports versions below 6.1.
- **Formatting is part of `lint`.** A badly formatted file fails the same check as a bad line of code.
- **`npm run check` runs its four steps side by side.** It finishes sooner, and still runs all of them.
- **The site deploys only after CI passes on main.** The deploy workflow waits for the CI workflow, so checks
  run once per push.
- **Commits use GitHub's no-reply address,** because the repository is public.

## Numbers

- **More time for the 200-rep tests.** GitHub's machines needed over 5 seconds, which is the test runner's
  default limit. The limit is now 30 seconds. What the tests check did not change.
- **Reps with too few notes or too many missed hits are left out of comparisons.** Their gaps can't be
  trusted.
- **"Wider than normal variation" is a third answer in Compare.** If the gap grew by more than normal
  variation, calling it "within normal variation" would be false.
- **Sessions with different rep counts** use 2 / (1/a + 1/b) as the rep count, which makes the formula exact.
- **The season band uses the session with the fewest reps,** which gives the widest and most careful band.
- **Simulated and real sessions never mix** in a session, chart or comparison.

## Saving

- **Sessions save when you hit Save, then keep themselves up to date.** Practice runs don't fill the season.
- **Restoring adds to what's there.** It never deletes anything, and a damaged file changes nothing.
- **Sessions can be deleted,** after a second click. One bad session would throw off normal variation.

## Arduino connection

- **CI compiles the Arduino program** for an Uno on every push, so a broken program can't sit unnoticed.
- **Hits before "# ready" are ignored.** Opening the port restarts an Uno, and leftover lines from before the
  restart use the old clock.
- **Unplugging throws out the rep.** The clock starts over, so hits from before and after can't be compared.
- **Pad count comes from the Arduino,** since the program already says how many pads it has.
- **The sensitivity slider multiplies instead of adding.** Going from a trigger level of 20 to 40 matters far
  more than going from 900 to 920. Levels are remembered and sent again after a restart.

## Tests

- **Hardware and ear tests save raw hits,** so an old run can be measured again if the math ever changes.
- **In the same-pad test, a hit only one sensor caught counts against the score.** Leaving it out would make
  the result look better than it is.
- **In the miss test, double triggers are counted apart,** so they can't cover up a miss.
- **The miss test starts on eighths.** 100 strokes at 180 bpm is playable that way. It can be changed.

## Sharing

- **Share links leave out the exercise name,** because someone could type a person's name there.
- **Shared reps have a checksum.** A link that got cut off shows an error instead of wrong numbers. It doesn't
  prove a link is real, since anyone could make one.
- **The report shows a habit first.** If there isn't one, it shows what came up in the most reps.

## Offline

- **The offline code is one short file written by hand,** so there's no extra package to keep updated.
- **An update shows up on the second visit.** The first visit after an update still opens the old copy while
  the new one downloads.

## Look

- **White page, black ink, one red.** The first version had a wood floor, cream panels, thick outlines and
  poster-size headings. It looked like a template, and the styling was louder than the numbers.
- **The style comes from sites people made by hand,** mostly snarescience.com, musictheory.net, ciechanow.ski and
  lowtechmagazine.com. What they share: normal-size text, thin lines, plain links and ordinary buttons. Nothing was
  copied from them.
- **Ordinary form controls.** Real radio buttons and drop-downs already look right on every computer, and nobody
  has to learn them.
- **The exercise is written out under the gap chart.** Drummers count beats, not note numbers. It assumes the rep
  starts on a beat.
- **Atkinson Hyperlegible for all text.** The Braille Institute made it so letters are hard to mix up, which helps
  from across a band room. That's why the zeros have a slash.
