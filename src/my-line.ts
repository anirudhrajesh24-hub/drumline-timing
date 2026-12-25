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
  floor: string // the gym floor behind everything
  boards: string // the seams between floor boards
  sheet: string // the paper that charts sit on
  ink: string // main text
  soft: string // quieter text
  mark: string // ordinary bars and dots
  accent: string // the one loud color, only for the thing to fix
  onAccent: string // text on top of the accent
  wood: string // the wooden base of a pad
  rubber: string // the playing surface of a pad
  chalk: string // the number written on the rubber
}

/**
 * Brown and red look alike to someone who is colorblind, so ordinary marks are very dark here and
 * very light in dark mode. tests/look.test.ts checks that new colors are still easy to read.
 */
export const COLORS: { light: Colors; dark: Colors } = {
  light: {
    floor: '#e3bd88',
    boards: '#d9b07a',
    sheet: '#f3dfbd',
    ink: '#2a1710',
    soft: '#5b3a26',
    mark: '#3d2317',
    accent: '#b3121c',
    onAccent: '#fff6e8',
    wood: '#c08a4e',
    rubber: '#4a3a33',
    chalk: '#f6e3c5',
  },
  dark: {
    floor: '#20130d',
    boards: '#2f1d14',
    sheet: '#2f1d14',
    ink: '#f6e3c5',
    soft: '#cfae86',
    mark: '#ecd3aa',
    accent: '#ff5d50',
    onAccent: '#20130d',
    wood: '#8a5a30',
    rubber: '#15100e',
    chalk: '#f6e3c5',
  },
}
