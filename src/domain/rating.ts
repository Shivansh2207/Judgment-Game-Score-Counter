export interface RatedParticipant { uid: string; rating: number; ratedGames: number; rank: number }

export function calculateMultiplayerRatingDelta(player: RatedParticipant, opponents: RatedParticipant[]): number {
  if (!opponents.length) return 0;
  const k = player.ratedGames < 10 ? 40 : 24;
  const total = opponents.reduce((sum, opponent) => {
    const expected = 1 / (1 + Math.pow(10, (opponent.rating - player.rating) / 400));
    const actual = player.rank < opponent.rank ? 1 : player.rank === opponent.rank ? 0.5 : 0;
    return sum + k * (actual - expected);
  }, 0);
  return Math.round(total / opponents.length);
}

export function applyRatingDelta(rating: number, delta: number): number { return Math.max(100, rating + delta); }
