import { collection, doc, getDocs, limit, onSnapshot, orderBy, query, startAfter, where, type DocumentSnapshot, type Unsubscribe } from 'firebase/firestore';
import { callFunction } from '../firebase/calls';
import { firestore } from '../firebase/client';
import type { GameMode, GamePlayer, GamePlayerInput, GameRound, JudgmentGame, RoundResult } from '../models';
import { commitLocalRound, createLocalGame, isLocalGameId, loadLocalRounds, observeLocalGame, observeLocalPlayers } from './localGameStore';

export interface CreateGameInput { name: string; mode: GameMode; startingCards: number; players: GamePlayerInput[]; firstStarterPlayerId?: string }
export interface CreateGameResult { gameId: string; joinCode: string }
export const createGame = async (input: CreateGameInput): Promise<CreateGameResult> => {
  // The scorekeeper is intentionally local-first: a game starts immediately and
  // does not require a lobby, room code, or a deployed Cloud Function.
  if (!input.players.length) throw new Error('Add at least one player name before starting.');
  return createLocalGame({ name: input.name, startingCards: input.startingCards, players: input.players, ownerUid: input.players[0]?.linkedUid ?? 'local-player', firstStarterPlayerId: input.firstStarterPlayerId });
};
export const joinGame = (code: string) => callFunction<{ code: string }, { gameId: string }>('joinGameByCode', { code: code.trim().toUpperCase() });
export const startGame = (gameId: string, aceOfSpadesPlayerId: string, expectedGameVersion: number) => isLocalGameId(gameId) ? Promise.resolve({ started: true }) : callFunction('startGame', { gameId, aceOfSpadesPlayerId, expectedGameVersion });
export const commitRound = (input: { gameId: string; operationId: string; expectedGameVersion: number; roundIndex: number; judgments: Record<string, number>; results: Record<string, RoundResult> }) => isLocalGameId(input.gameId) ? commitLocalRound(input) : callFunction<typeof input, { round: GameRound; gameVersion: number }>('commitRound', input);
export const undoLatestRound = (gameId: string, expectedGameVersion: number) => callFunction('undoLatestRound', { gameId, expectedGameVersion });
export const submitConfirmation = (gameId: string, decision: 'confirmed' | 'disputed', reason?: string) => callFunction('submitGameConfirmation', { gameId, decision, reason });
export const convertToCasual = (gameId: string) => callFunction('convertPendingGameToCasual', { gameId });
export const reportGame = (gameId: string, reason: string, details: string) => callFunction('reportGame', { gameId, reason, details });

export function observeGame(gameId: string, callback: (game: JudgmentGame | null) => void): Unsubscribe { return isLocalGameId(gameId) ? observeLocalGame(gameId, callback) : onSnapshot(doc(firestore, 'games', gameId), (snapshot) => callback(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as JudgmentGame) : null)); }
export function observePlayers(gameId: string, callback: (players: GamePlayer[]) => void): Unsubscribe { return isLocalGameId(gameId) ? observeLocalPlayers(gameId, callback) : onSnapshot(query(collection(firestore, 'games', gameId, 'players'), orderBy('seatIndex')), (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as GamePlayer)))); }
export async function loadRounds(gameId: string): Promise<GameRound[]> { if (isLocalGameId(gameId)) return loadLocalRounds(gameId); const snapshot = await getDocs(query(collection(firestore, 'games', gameId, 'rounds'), where('status', '==', 'completed'), orderBy('roundIndex'))); return snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as GameRound)); }
export async function loadCompletedGames(uid: string, after?: DocumentSnapshot): Promise<{ games: JudgmentGame[]; cursor: DocumentSnapshot | null }> { const constraints = [where('memberUids', 'array-contains', uid), where('status', 'in', ['confirmed', 'completed_casual']), orderBy('updatedAt', 'desc'), ...(after ? [startAfter(after)] : []), limit(15)]; const snapshot = await getDocs(query(collection(firestore, 'games'), ...constraints)); return { games: snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as JudgmentGame)), cursor: snapshot.docs.at(-1) ?? null }; }
