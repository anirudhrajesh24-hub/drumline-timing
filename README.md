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
