/**
 * Everything that makes this site ours lives in this file: the name, the colors, the words we say
 * and the exercises we play. Change it here and the whole site follows.
 */
export const SITE_NAME = 'Drumline Timing'

/** Why I started this, in my own words. While it's empty the site shows a blank spot. */
export const WHY = ''

/** A photo of our real pads. Put the file in the public folder and its name here, like 'pads.jpg'. */
export const PHOTO = ''

/** What the line says about a rep. */
export const WORDS = { messy: 'dirty', messier: 'dirtier', tight: 'clean', tighter: 'cleaner' }

export interface Exercise {
  name: string
  bpm: number
  notesPerBeat: number // 2 for eighths, 4 for sixteenths
  notes: number // how many notes the simulator plays
}

/** To add an exercise, copy a line and change it. The first one is picked when the site opens. */
export const EXERCISES: Exercise[] = [
  { name: 'Sixteenths', bpm: 100, notesPerBeat: 4, notes: 32 },
  { name: 'Eighths', bpm: 120, notesPerBeat: 2, notes: 32 },
]

export interface Colors {
  page: string // behind everything
  ink: string // main text
  soft: string // quieter text
  line: string // borders, gridlines
  mark: string // ordinary bars and dots
  accent: string // the one loud color, only for the thing to fix
  onAccent: string // text on top of the accent
  wood: string // the painted base of a pad
  rubber: string // the gum rubber you play on
  chalk: string // the number written on the rubber
}

/**
 * Gray and red can look alike to someone who is colorblind, so ordinary marks are much darker than the
 * red in light mode and much lighter in dark mode. tests/look.test.ts checks that new colors are still
 * easy to read.
 */
export const COLORS: { light: Colors; dark: Colors } = {
  light: {
    page: '#ffffff',
    ink: '#1a1a1a',
    soft: '#585858',
    line: '#c8c8c8',
    mark: '#2b2b2b',
    accent: '#c4161c',
    onAccent: '#ffffff',
    wood: '#2f3133',
    rubber: '#d6a469',
    chalk: '#1a1a1a',
  },
  dark: {
    page: '#17181a',
    ink: '#ececec',
    soft: '#a9a9a9',
    line: '#45474a',
    mark: '#d8d8d8',
    accent: '#ff6a5f',
    onAccent: '#17181a',
    wood: '#3c3f42',
    rubber: '#c79660',
    chalk: '#17181a',
  },
}
