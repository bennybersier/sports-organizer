/**
 * Periods of a basketball game: four quarters, then as many overtimes as it
 * takes to break the tie.
 *
 * Scores, video links and a game sheet's period box are all stored as one
 * list in this order — the fifth entry is the first overtime, not a "fifth
 * quarter" — so every place that labels them asks here which is which.
 */
export const REGULATION_PERIODS = 4;

/** Four quarters and up to four overtimes; the database holds no more. */
export const MAX_PERIODS = 8;

export function isOvertime(index: number): boolean {
  return index >= REGULATION_PERIODS;
}

/** 1-based within its kind: index 4 is the first overtime, so 1. */
export function periodNumber(index: number): number {
  return isOvertime(index) ? index - REGULATION_PERIODS + 1 : index + 1;
}
