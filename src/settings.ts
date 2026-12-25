/** Every cutoff lives here. */
export const SETTINGS = {
  blockNotes: 4, // bootstrap block length, in notes
  resamples: 1000,
  seed: 2027,
  fastNoteMs: 94, // warn below this spacing, because grouping gets less reliable
} as const
