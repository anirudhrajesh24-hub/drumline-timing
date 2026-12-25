# Setup

## What you need

- [Node.js](https://nodejs.org) 24 or newer. `.nvmrc` has the version the checks run on.
- [Git](https://git-scm.com)
- [VS Code](https://code.visualstudio.com)
- Chrome or Edge, if you want to connect an Arduino

## Open it

```
git clone https://github.com/anirudhrajesh24-hub/drumline-timing.git
cd drumline-timing
npm install
code .
```

VS Code will offer the recommended extensions. Say yes.

## Run it

```
npm run dev
```

Open http://localhost:5173. To use breakpoints, press F5 in VS Code while the dev site is running.

## Test it

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run check`     | Lint, types, tests and build at once  |
| `npm run lint`      | Code rules, then formatting           |
| `npm run typecheck` | TypeScript in strict mode             |
| `npm test`          | Unit tests                            |
| `npm run e2e`       | Clicks through the site in Chrome     |
| `npm run build`     | Builds the real site into `dist`      |
| `npm run format`    | Fixes formatting                      |
| `npm run preview`   | Serves the built site on your machine |

Run `npm run check` before every commit.
