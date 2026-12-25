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
