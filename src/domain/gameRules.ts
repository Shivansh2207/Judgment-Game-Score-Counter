import type { Suit } from '../models';

export const SUITS: Suit[] = ['spade', 'diamond', 'flower', 'heart'];

export function cardsForRound(startingCards: number, roundIndex: number): number {
  if (!Number.isInteger(startingCards) || startingCards < 1) throw new Error('Starting cards must be a positive whole number.');
  if (!Number.isInteger(roundIndex) || roundIndex < 0 || roundIndex >= startingCards) throw new Error('Round index is out of range.');
  return startingCards - roundIndex;
}

export function hukumForRound(roundIndex: number): Suit {
  if (!Number.isInteger(roundIndex) || roundIndex < 0) throw new Error('Round index is invalid.');
  return SUITS[roundIndex % SUITS.length]!;
}

export function rotateSeatIndex(starterSeatIndex: number, roundIndex: number, playerCount: number): number {
  if (playerCount < 1 || !Number.isInteger(playerCount)) throw new Error('At least one player is required.');
  return (starterSeatIndex + roundIndex) % playerCount;
}

export function orderedFromStarter<T>(seatOrder: T[], starterIndex: number): T[] {
  if (!seatOrder.length || starterIndex < 0 || starterIndex >= seatOrder.length) throw new Error('Starter is not in the seating order.');
  return [...seatOrder.slice(starterIndex), ...seatOrder.slice(0, starterIndex)];
}

export function forbiddenJudgment(cardsInRound: number, previousJudgments: number[]): number | null {
  const candidate = cardsInRound - previousJudgments.reduce((sum, value) => sum + value, 0);
  return candidate >= 0 && candidate <= cardsInRound ? candidate : null;
}

export function validateJudgments(cardsInRound: number, orderedPlayerIds: string[], judgments: Record<string, number>): void {
  for (const id of orderedPlayerIds) {
    const value = judgments[id];
    if (!Number.isInteger(value) || value! < 0 || value! > cardsInRound) throw new Error('Every judgment must be a whole number within the round range.');
  }
  const total = orderedPlayerIds.reduce((sum, id) => sum + judgments[id]!, 0);
  if (total === cardsInRound) throw new Error(`Total judgments cannot equal ${cardsInRound}.`);
}

export function validateDeck(playerCount: number, startingCards: number): { valid: boolean; cardsUsed: number; cardsAside: number } {
  const whole = Number.isInteger(playerCount) && Number.isInteger(startingCards);
  const cardsUsed = whole ? playerCount * startingCards : 0;
  return { valid: whole && playerCount >= 1 && playerCount <= 10 && startingCards >= 1 && cardsUsed <= 52, cardsUsed, cardsAside: whole ? 52 - cardsUsed : 52 };
}
