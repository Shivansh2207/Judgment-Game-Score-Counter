export interface Ranked<T> { item: T; rank: number; score: number }

export function rankWithTies<T>(items: T[], scoreOf: (item: T) => number): Ranked<T>[] {
  const sorted = [...items].sort((a, b) => scoreOf(b) - scoreOf(a));
  let previousScore: number | undefined;
  let rank = 0;
  return sorted.map((item, index) => {
    const score = scoreOf(item);
    if (score !== previousScore) rank = index + 1;
    previousScore = score;
    return { item, score, rank };
  });
}
