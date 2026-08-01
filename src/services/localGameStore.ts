import AsyncStorage from '@react-native-async-storage/async-storage';
import { Timestamp } from 'firebase/firestore';
import type { GamePlayer, GamePlayerInput, GameRound, JudgmentGame, RoundResult } from '../models';
import { cardsForRound, hukumForRound, orderedFromStarter, validateJudgments } from '../domain/gameRules';
import { scoreJudgment } from '../domain/scoring';

const STORAGE_KEY = 'judgment-local-games-v1';

export interface LocalGameRecord {
  game: JudgmentGame;
  players: GamePlayer[];
  rounds: GameRound[];
}

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();
const gamesListeners = new Set<Listener>();

function now() { return Timestamp.now(); }

async function readAll(): Promise<LocalGameRecord[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as LocalGameRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(records: LocalGameRecord[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function notify(gameId: string) {
  listeners.get(gameId)?.forEach((listener) => listener());
  gamesListeners.forEach((listener) => listener());
}

export function isLocalGameId(gameId: string) { return gameId.startsWith('local_'); }

export async function createLocalGame(input: { name: string; startingCards: number; players: GamePlayerInput[]; ownerUid: string; firstStarterPlayerId?: string }): Promise<{ gameId: string; joinCode: string }> {
  const gameId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const timestamp = now();
  const players: GamePlayer[] = input.players.map((inputPlayer) => ({ ...inputPlayer, gameId, score: 0, exactJudgments: 0, bustedRounds: 0, successfulZeroJudgments: 0, finalRank: null, createdAt: timestamp, updatedAt: timestamp }));
  const seatOrder = players.map((player) => player.id);
  const firstPlayer = players[0]!;
  const firstStarterPlayerId = players.some((player) => player.id === input.firstStarterPlayerId) ? input.firstStarterPlayerId! : firstPlayer.id;
  const game: JudgmentGame = {
    id: gameId,
    name: input.name,
    mode: 'casual',
    ownerUid: input.ownerUid,
    hostUid: input.ownerUid,
    memberUids: [input.ownerUid],
    status: 'active',
    phase: 'judgment_entry',
    joinCode: null,
    startingCards: input.startingCards,
    totalRounds: input.startingCards,
    currentRoundIndex: 0,
    currentStarterPlayerId: firstStarterPlayerId,
    firstStarterPlayerId,
    aceOfSpadesPlayerId: firstStarterPlayerId,
    seatOrder,
    playerCount: players.length,
    registeredPlayerCount: players.filter((player) => player.type === 'registered').length,
    guestPlayerCount: players.filter((player) => player.type === 'guest').length,
    currentHukum: hukumForRound(0),
    ratedEligible: false,
    ratedEligibilityIssues: [],
    version: 1,
    leaderboardProcessed: false,
    createdAt: timestamp,
    updatedAt: timestamp,
    startedAt: timestamp,
    completedAt: null,
  };
  const records = await readAll();
  records.unshift({ game, players, rounds: [] });
  await writeAll(records.slice(0, 25));
  notify(gameId);
  return { gameId, joinCode: '' };
}

export function observeLocalGame(gameId: string, callback: (game: JudgmentGame | null) => void) {
  let active = true;
  const emit = async () => {
    const record = (await readAll()).find((item) => item.game.id === gameId);
    if (active) callback(record?.game ?? null);
  };
  const set = listeners.get(gameId) ?? new Set<Listener>();
  set.add(emit);
  listeners.set(gameId, set);
  void emit();
  return () => { active = false; set.delete(emit); if (!set.size) listeners.delete(gameId); };
}

export function observeLocalPlayers(gameId: string, callback: (players: GamePlayer[]) => void) {
  let active = true;
  const emit = async () => {
    const record = (await readAll()).find((item) => item.game.id === gameId);
    if (active) callback(record?.players ?? []);
  };
  const set = listeners.get(gameId) ?? new Set<Listener>();
  set.add(emit);
  listeners.set(gameId, set);
  void emit();
  return () => { active = false; set.delete(emit); if (!set.size) listeners.delete(gameId); };
}

export async function commitLocalRound(input: { gameId: string; operationId: string; roundIndex: number; judgments: Record<string, number>; results: Record<string, RoundResult> }) {
  const records = await readAll();
  const record = records.find((item) => item.game.id === input.gameId);
  if (!record) throw new Error('This local game is unavailable.');
  const { game, players } = record;
  if (game.status !== 'active') throw new Error('This game is already complete.');
  if (game.currentRoundIndex !== input.roundIndex) throw new Error('This round has changed.');
  const order = orderedFromStarter(game.seatOrder, game.seatOrder.indexOf(game.currentStarterPlayerId ?? game.seatOrder[0]!));
  const cards = cardsForRound(game.startingCards, input.roundIndex);
  validateJudgments(cards, order, input.judgments);
  const entries: Record<string, GameRound['entries'][string]> = {};
  for (const player of players) {
    const judgment = input.judgments[player.id]!;
    const result = input.results[player.id];
    if (!result) throw new Error('Choose Made Judgment or Busted for every player.');
    const pointsEarned = scoreJudgment(judgment, result);
    entries[player.id] = { playerId: player.id, judgment, result, pointsEarned, totalScoreAfterRound: player.score + pointsEarned };
    player.score += pointsEarned;
    player.exactJudgments += result === 'made' ? 1 : 0;
    player.bustedRounds += result === 'busted' ? 1 : 0;
    player.successfulZeroJudgments += result === 'made' && judgment === 0 ? 1 : 0;
    player.updatedAt = now();
  }
  const round: GameRound = { id: `round_${String(input.roundIndex).padStart(3, '0')}`, gameId: input.gameId, roundIndex: input.roundIndex, cardsPerPlayer: cards, hukum: hukumForRound(input.roundIndex), starterPlayerId: game.currentStarterPlayerId ?? game.seatOrder[0]!, judgmentOrder: order, entries, totalJudgments: order.reduce((sum, id) => sum + input.judgments[id]!, 0), operationId: input.operationId, status: 'completed', createdByUid: game.hostUid, completedAt: now(), undoneAt: null };
  record.rounds = [...record.rounds.filter((item) => item.roundIndex !== input.roundIndex), round];
  const final = input.roundIndex === game.totalRounds - 1;
  const nextStarter = game.seatOrder[(game.seatOrder.indexOf(game.currentStarterPlayerId ?? game.seatOrder[0]!) + 1) % game.seatOrder.length]!;
  game.currentRoundIndex = final ? input.roundIndex : input.roundIndex + 1;
  game.currentStarterPlayerId = final ? game.currentStarterPlayerId : nextStarter;
  game.currentHukum = hukumForRound(input.roundIndex);
  game.status = final ? 'completed_casual' : 'active';
  game.phase = final ? 'complete' : 'judgment_entry';
  game.completedAt = final ? now() : null;
  game.updatedAt = now();
  game.version += 1;
  await writeAll(records);
  notify(input.gameId);
  return { round, gameVersion: game.version };
}

export async function loadLocalGame(gameId: string) { return (await readAll()).find((item) => item.game.id === gameId) ?? null; }
export async function loadLocalRounds(gameId: string) { return (await loadLocalGame(gameId))?.rounds.filter((round) => round.status === 'completed') ?? []; }
export async function loadLocalGames(uid: string) { return (await readAll()).filter((item) => item.game.memberUids.includes(uid)).map((item) => item.game); }
export async function loadKnownPlayerNames(uid: string) { const records = (await readAll()).filter((item) => item.game.memberUids.includes(uid)); const names = records.flatMap((record) => record.players.map((player) => player.displayName.trim()).filter(Boolean)); return [...new Map(names.map((playerName) => [playerName.toLocaleLowerCase(), playerName])).values()]; }
export async function deleteLocalGame(gameId: string) { const records = await readAll(); const next = records.filter((item) => item.game.id !== gameId); if (next.length === records.length) return false; await writeAll(next); notify(gameId); return true; }

export function observeLocalGames(uid: string, callback: (games: JudgmentGame[]) => void) {
  let active = true;
  const emit = async () => { if (active) callback(await loadLocalGames(uid)); };
  gamesListeners.add(emit);
  void emit();
  return () => { active = false; gamesListeners.delete(emit); };
}
