# Drumline Timing

Shows how tightly a drumline section plays together.

**Live site:** https://anirudhrajesh24-hub.github.io/drumline-timing/

![The Results screen, showing a simulated rep where pad 4 played early](docs/results.png)

_This rep is simulated. No one played it._

## The problem

When a rep is dirty, everybody hears it. Hearing _why_ is harder. One pad might rush every note, or the
whole line might come apart in the last two bars.

This measures a section against itself. A sensor sits under each practice pad, and every sensor connects to
one Arduino, so all the hits share one clock. The website groups the hits into notes and names the main thing
to fix, with charts to back it up.

## Why I made this

<!-- ANIRUDH: write this part yourself. -->

_To be written._

## Run it

You need Node.js 24 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173. [docs/SETUP.md](docs/SETUP.md) has the full steps.

## How it works

1. A piezo disc under each pad makes a small voltage when the pad is hit.
2. One Arduino checks every pad and saves the time of each hit on a single clock.
3. The site reads the hits over USB and groups them into notes using the tempo.
4. The **section gap** is the time from the first pad to the last pad on a note.
5. Each pad is compared with the middle of the _other_ pads, since there's no click track.
6. The site names one thing to fix, and only if it's too big and too steady to be luck.

No hardware? The site opens on a simulated rep, and the Record screen can make more. Anything simulated is always
marked. After one visit it also works with no internet.

- [docs/LEARN.md](docs/LEARN.md) explains the math with worked examples.
- [docs/HARDWARE.md](docs/HARDWARE.md) has the parts, wiring and hardware tests.
- [DECISIONS.md](DECISIONS.md) lists the choices made and why.

Built with React, TypeScript and Vite. There is no server. Sessions stay in your browser.

## Results so far

None yet. The sensors have not been built, and nothing here has been tested on a real pad.

## Limits

- Unison single strokes only. No flams, rolls or split parts.
- With 2 pads it can show the difference, but not which one is off.
- One rep is not proof. It takes 3 reps in a row before anything is called a habit.
- Reading the Arduino needs Chrome or Edge on a laptop.

## License

[MIT](LICENSE)

The Barlow and Barlow Condensed fonts use the SIL Open Font License. The full text is in
[public/font-licenses.txt](public/font-licenses.txt).
