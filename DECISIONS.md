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
