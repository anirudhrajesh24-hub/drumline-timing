import { spearman, spearmanInterval, type Interval } from './stats.ts'

export const EAR_REPS = 20

export interface EarResult {
  correlation: number
  ci: Interval
  sentence: string
  agrees: boolean
}

/** Does a wider gap really get a lower score? Null when there's no answer to give. */
export function earResult(gaps: number[], scores: number[]): EarResult | null {
  const correlation = spearman(gaps, scores)
  if (gaps.length < 5 || !Number.isFinite(correlation)) return null // every score or every gap was the same
  const ci = spearmanInterval(gaps, scores)
  const agrees = ci.high < 0
  const sentence = agrees
    ? 'The ear and the system agree. Reps with a bigger gap got lower scores.'
    : ci.low > 0
      ? 'The system disagrees with the ear. Reps with a bigger gap got higher scores.'
      : 'The ear and the system don’t agree yet.'
  return { correlation, ci, sentence, agrees }
}
