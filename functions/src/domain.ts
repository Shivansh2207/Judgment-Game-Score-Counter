export type Suit = 'spade' | 'diamond' | 'flower' | 'heart';
export type RoundResult = 'made' | 'busted';
export interface RatedParticipant { uid: string; rating: number; ratedGames: number; rank: number }

export function cardsForRound(startingCards: number, roundIndex: number): number { return startingCards - roundIndex; }
export function hukumForRound(roundIndex: number): Suit { return (['spade', 'diamond', 'flower', 'heart'] as const)[roundIndex % 4]!; }
export function orderedFromStarter<T>(seatOrder: T[], starterIndex: number): T[] { return [...seatOrder.slice(starterIndex), ...seatOrder.slice(0, starterIndex)]; }
export function scoreJudgment(judgment: number, result: RoundResult): number { return result === 'busted' ? 0 : judgment === 0 ? 10 : judgment * 10; }
export function calculateMultiplayerRatingDelta(player: RatedParticipant, opponents: RatedParticipant[]): number { if (!opponents.length) return 0; const k = player.ratedGames < 10 ? 40 : 24; const total = opponents.reduce((sum, opponent) => { const expected = 1 / (1 + Math.pow(10, (opponent.rating - player.rating) / 400)); const actual = player.rank < opponent.rank ? 1 : player.rank === opponent.rank ? .5 : 0; return sum + k * (actual - expected); }, 0); return Math.round(total / opponents.length); }
export function competitionRanks<T>(items: T[], scoreOf: (item: T) => number): Map<T, number> { const sorted = [...items].sort((a, b) => scoreOf(b) - scoreOf(a)); const result = new Map<T, number>(); let prior: number | undefined; let rank = 0; sorted.forEach((item, index) => { const score = scoreOf(item); if (score !== prior) rank = index + 1; prior = score; result.set(item, rank); }); return result; }
