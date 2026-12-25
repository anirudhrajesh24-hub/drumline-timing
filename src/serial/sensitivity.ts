const [LOW, HIGH] = [20, 1000] // the range the Arduino accepts

/**
 * A slider from 0 to 100 where further right catches softer hits. Equal steps multiply the trigger
 * level instead of adding to it, because going from 20 to 40 matters far more than 900 to 920.
 */
export const toThreshold = (sensitivity: number) => Math.round(LOW * (HIGH / LOW) ** (1 - sensitivity / 100))
export const toSensitivity = (threshold: number) =>
  Math.round(100 * (1 - Math.log(threshold / LOW) / Math.log(HIGH / LOW)))
