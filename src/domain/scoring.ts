import type { RoundResult } from '../models';

export function scoreJudgment(judgment: number, result: RoundResult): number {
  if (!Number.isInteger(judgment) || judgment < 0) throw new Error('Judgment must be a non-negative whole number.');
  if (result === 'busted') return 0;
  return judgment === 0 ? 10 : judgment * 10;
}
