/** Every cutoff lives here. The 5 ms and 1.5x values are starting choices, not proven facts. */
export const SETTINGS = {
  nameGapMs: 5, // a pad or a spread must be at least this far off to be reported
  lateRatio: 1.5, // the end must be this many times wider than the start
  missingLimit: 0.1, // above this share of missed hits, check the sensors first
  habitReps: 3, // reps in a row before we call something a habit
  blockNotes: 4, // bootstrap block length, in notes
  resamples: 1000,
  seed: 2027,
  fastNoteMs: 94, // warn below this spacing, because grouping gets less reliable
  minFirmDf: 10, // fewer degrees of freedom than this is an "early estimate"
  minReps: 3, // ask for at least this many reps in a session
} as const
